import sys, numpy as np, OpenEXR, oidn, ctypes, glob, os
src, dst, mode = sys.argv[1], sys.argv[2], sys.argv[3]
with OpenEXR.File(src) as f:
    ch = f.parts[0].channels
    g = lambda n: np.ascontiguousarray(np.asarray(ch["ViewLayer." + n].pixels, dtype=np.float32)[..., :3])
    col = g("Combined"); alb = np.ascontiguousarray(np.clip(g("DiffCol") + g("GlossCol") * 0.5, 0, 1))
    nrm = np.ascontiguousarray(np.dstack([np.asarray(ch["ViewLayer.Normal." + c].pixels, dtype=np.float32) for c in "XYZ"]))
print(col.shape, col.dtype, col.flags['C_CONTIGUOUS'], float(col.max()), float(alb.mean()), float(nrm.min()), float(nrm.max()))
H, W = col.shape[:2]
out = np.zeros((H, W, 3), np.float32)
d = oidn.NewDevice(); oidn.CommitDevice(d)
flt = oidn.NewFilter(d, "RT")
imgs = [("color", col), ("output", out)] + ([("albedo", alb), ("normal", nrm)] if mode == "aux" else [])
for name, arr in imgs:
    oidn.SetSharedFilterImage(flt, name, arr, oidn.FORMAT_FLOAT3, W, H)
lib = ctypes.CDLL(glob.glob(os.path.join(os.path.dirname(oidn.__file__), "lib.linux.x64", "libOpenImageDenoise.so*"))[0])
setb = getattr(lib, "oidnSetFilterBool", None) or getattr(lib, "oidnSetFilter1b")
setb.argtypes = [ctypes.c_void_p, ctypes.c_char_p, ctypes.c_bool]
setb(flt, b"hdr", True)
oidn.CommitFilter(flt); oidn.ExecuteFilter(flt)
print("oidn", oidn.GetDeviceError(d), float(out.mean()))
with OpenEXR.File({"compression": OpenEXR.ZIP_COMPRESSION, "type": OpenEXR.scanlineimage}, {"RGB": out}) as o:
    o.write(dst)
