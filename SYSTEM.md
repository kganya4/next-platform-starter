# How an order flows: the ListingReady system

**Short answer:** agents text a **business number, not your personal phone.** An AI assistant answers that number, takes the order, saves the photos, and starts the edits. You only step in to **approve or reject** the finished work. Nothing reaches a client until you tap **Approve**.

## The flow

```mermaid
flowchart TD
    A[Agent texts photos to the business number] --> B[AI assistant replies in seconds:<br/>'Got them! 18 photos for 412 Elm. Back by 9am tomorrow.']
    B --> C{Anything missing?<br/>address, services, rooms}
    C -- yes --> B2[Assistant asks the agent] --> C
    C -- no --> D[Photos saved to Google Drive<br/>Order logged in CRM: LR-0007]
    D --> E[Edits run in the background<br/>enhance, stage, build video]
    E --> F[📲 You get a text:<br/>'LR-0007 ready for review' + link]
    F --> G[Review page: before/after for every photo<br/>Approve or Send back with a note]
    G -- Send back --> E
    G -- Approve --> H[Client gets the delivery text<br/>Drive link + Stripe invoice]
    H --> I[Stripe marks it paid automatically]
    I --> J[Day 2: assistant asks for a review and a referral]
```

## Who does what
| Step | Automated | You |
|---|---|---|
| Answer texts in seconds, 24/7 | ✅ AI assistant | — |
| Ask follow-up questions (address, rooms, style) | ✅ | — |
| Save photos to Drive, create the order record (CRM) | ✅ | — |
| Photo enhancement, virtual staging, video | ✅ through the editing tools' APIs | — |
| Quality check | AI pre-check flags obvious problems | ✅ **Final look: Approve or Send back** |
| Deliver files and invoice | ✅ only after you approve | — |
| Payment tracking and receipts | ✅ Stripe | — |
| Follow-ups: review request, "got another listing?" | ✅ | — |
| Odd requests and unhappy clients | Assistant hands off and pings you | ✅ |
| **Cold outreach to new agents** | ❌ **Never automated** (see the warning below) | ✅ You send these one by one |

## Payment: Stripe invoices, not Venmo or Zelle
- **Use a Stripe invoice for each order.** The system creates it automatically with the order number, the address and itemized services, e.g. "Photo enhancement – $39, Rush – $10". The agent taps the link and pays with a card or Apple Pay, and gets a branded receipt. That looks like a real company, which is the professional feel you want.
- **Venmo and Zelle look personal** and give no invoice or receipt trail that agents' brokerages expect. Zelle also has no buyer protection. Skip both.
- Stripe takes about 3% per payment. On a $99 order that's roughly $3.

## Accounts you need to create (only you can sign up)
| Account | Why | Notes |
|---|---|---|
| **Twilio** (business number) | The number agents text, with an AI assistant that can reply | Pick a 580 number. US carriers require a business texting registration ("A2P 10DLC", sole-proprietor option) before you can send. **This takes days to a couple of weeks**, so start it first. |
| **Stripe** | Invoices and payments | Free to open. Connect your bank account. |
| **Anthropic API key** | The AI assistant's brain | Costs pennies per conversation |
| **Google Cloud service account** | Lets the system save photos to your Drive and log orders in a Sheet | Free |
| **Editing tools with an API** | Background editing | An enhancement API (e.g. Autoenhance) and a staging API (e.g. Virtual Staging AI). Video can be built automatically from photos. The cinematic AI video may stay a manual step at first. |

## Rollout
**Phase 1 — this week (manual, start earning now):** a Google Voice 580 number, the templates in `OPERATIONS.md`, and you doing intake and delivery yourself. You start getting customers while Phase 2 is built. Twilio's registration takes time anyway.

**Phase 2 — the automated system:**
- The texting assistant.
- Drive and CRM logging.
- Editing in the background.
- A private review page on your website (`/review`) with Approve and Send back buttons.
- Stripe invoicing and automatic follow-ups.

It runs on your Netlify site using the accounts above. Build it in this repo; test it end-to-end once the accounts exist.

## ⚠️ Texting rules (important)
- **The AI assistant only replies to agents who text you first.** That's allowed.
- **Cold outreach texts must be sent by you, one at a time, from your phone.** Automated or bulk marketing texts to people who haven't opted in can break federal law (the TCPA) and get the number shut down by carriers. Fines are per message.
- Every automated message includes "Reply STOP to opt out." Twilio handles STOP automatically.
