# Project Builder: release notes (new entries)

**New in this package: the Dec 22 · v2.20.3 entry at the top. It follows v2.20.2 (Dec 22), which should already be on the page; if it is not, publish the entries under it too.**

These go **at the top** of https://tools.fremontmakers.com/release-notes, newest first, above the 26 Oct entries. Don't change or remove the older entries. They describe the **new Project Builder at /projectbuilder**: label them that way and publish them when it goes live, or now marked "coming with the new Project Builder" if the owner prefers.


## Dec 22, 2026 · v2.20.3 · page fingerprint 7951b8d6…d21c
**The discount now prints on the quote itself**
- **Customer estimate:** on a quote for one home, a discount now prints right on the quote page, under **Product subtotal**, for example "Discount (5% of product subtotal) −$245.98". The page ends on the same total as the estimate.
- Before this, the quote page left the discount off and showed a total without it; the discount was only on a second page. If you printed or sent a customer estimate with a discount on Dec 22, open **Customer estimate** again and send the new one.
- Hardware, crown, freight and install added on **Extras and discounts** print in that same summary, so a one-home quote is one page.
- Quotes with several models or several homes still get the separate **Extras and discounts** page.
- No amounts changed: estimate totals, tax, contracts and invoices are the same as before.
- Reload the page (close old tabs) to get this.

## Dec 22, 2026 · v2.20.2 · page fingerprint 7951b8d6…d21c
**Discounts as a percent**
- **Estimate, Extras and discounts:** a discount can now be **% off** as well as **$ off**. Pick **% off**, type the percent, and the tool shows the dollars as you type, for example "10% off · −$414.61". The percent comes off the cabinets and product extras, not assembly, freight or tax, and it lowers the sales tax.
- If the cabinets change, the discount follows them. The estimate, review and summary show "Discount (10%) −$X", and the margin uses the dollars.
- **Customer estimate:** a new **Extras and discounts** page lists the extras and prints "Discount (10%) −$X". Customers never see cost, markup or margin.
- **Change orders:** the same **$ off / % off** choice. On a change order the percent comes off the cabinets that change order adds.
- Dollar discounts work exactly as before, and approved or signed estimates stay locked.
- Reload the page (close old tabs) to get this.
- **Kristy:** once it's live, please try a **% off** discount on a test quote and check the dollars and the total.

## Dec 21, 2026 · v2.20.1 · page fingerprint 7951b8d6…d21c
**A tidier Project drafts list**
- **New project:** the **Project drafts** list now looks like the other lists in the tool, with clear columns, spacing and headings. It had come out squished in 2.20.0.
- **Invoices & payments:** the **Every invoice, issued to paid** list gets the same tidy look.
- **New project:** typing a decimal in a percent box (for example a markup of 8.7) keeps what you type.
- Reload the page (close old tabs) to get this.

## Dec 21, 2026 · v2.20.0 · page fingerprint 7951b8d6…d21c
**Project drafts you can find again, and plainer words across the tool**
- **New project: Save as draft.** Partway through a new project, **Save as draft** keeps it and says "Saved as a draft. Pick it up from New project." Leaving the page keeps it too.
- **New project lists the drafts** first: customer, project, who started it, when it was last saved and how far along it is. Each has **Continue** and **Delete** (Delete asks first). **Start a blank project** opens an empty form. Everyone sees every draft, labeled with who started it, and a draft stays until someone continues it into a project or deletes it. Drafts never count in the Dashboard, Pipeline or any total.
- Duplicating a project, starting from a template or a site visit, or starting from a referral no longer replaces a draft that was open: it's saved to the list first.
- **Shipping:** when a pasted or dropped email isn't a Wholesale Cabinets order or shipment, the job's Shipping tab opens the form to type it in, with the reason above it.
- **Dashboard:** the "Sample data" note no longer shows on the live tool.
- **Close-out packet:** says "What you received" and lists the pieces in plain words instead of SKU codes.
- **Signed quote:** the "Buyer initials / Date" lines at the foot of each quote page fill in with the buyer's initials and the signing date.
- **Signing page:** the buyer sees "Questions, or want a paper copy instead? Email Fremont Makers at hello@fremontmakers.com." The countersign page no longer shows it.
- **Payments:** the reference box follows the payment method (Check #, Last 4 / reference, Reference (optional)), and a card payment never says "no check number". A finalized change order reads "Ready to sign" or "Out for signature", not "Sent"; one signed outside the tool reads "Signed outside". An unsent invoice reads "Planned · goes out at delivery" instead of "Sent at its stage". Receipts are described as what they are: sent when someone presses Email receipt.
- **Margins say what they're based on:** "Estimate margin", "Job margin after change orders", and "X% gross margin, year to date" on the Company P&L.
- **Plain words:** the Invoices list is "Every invoice, issued to paid", unissued invoices say "Issue them to give each one its number and its share of the sales tax", and the Price book says "item code (SKU)" and "overhead (G&A)". The number beside a menu item says what it counts when you point at it, for example "12 kinds of cabinet or part still need their markup set".

## Dec 21, 2026 · v2.19.1 · page fingerprint 7951b8d6…d21c
**Money that's really owed, verified deposits, and quotation PDFs that read every line**
- **Supplier PDFs:** a Wholesale Cabinets quotation now reads every line, even when a SKU wraps onto two lines in the PDF (like **SPRAYPAINT-VDH**). Descriptions read cleanly, for example "Dark Hickory Shaker · RTA Cabinets".
- If the lines read don't add up to the PDF's subtotal, the review shows how much is missing and opens **Add the missing line**: type the SKU, quantity and unit cost from the PDF. To add the lines short anyway, the button says so (**Add 13 lines anyway ($32.21 short)**) and asks once more. A price the reader can't match to a SKU shows as **Check this SKU**.
- **Dashboard and Deposits due** count only invoices that have been issued on signed jobs. Quotes that aren't signed show separately as **Quotes out: $X, not owed yet**.
- **Confirming a deposit** now waits until the payment is verified by someone other than the person who recorded it. Until then the project says **Deposit recorded, waiting for verification by someone else**, and the factory order stays locked. If it really can't wait, **More › Confirm deposit received before it's verified…** asks for the reason and logs your name with it.
- **One payment status:** an invoice that's paid but not yet verified reads **Paid, waiting for verification** everywhere. **Next up** no longer says "Collect…" when nothing is owed; it says **Waiting for verification** or **Paid in full**.
- **Reconcile** now flags payments with no check number or reference, and payments that haven't been verified yet.
- Reload the page (close old tabs) to get this.
- **Kristy:** once this is live, start a fresh **Delilah House** project and upload Braddy's quotation #2026123018. All 14 SKUs should come in, adding up to $3,799.02.

## Dec 11, 2026 · v2.19.0 · page fingerprint 7951b8d6…d21c
**A clearer path from estimate to contract, and an Overview that works as a dashboard**
- **Approving an estimate now locks it.** The estimate shows a banner: **Estimate v1 approved and locked**, with the total, who approved it and when. To change it, use **Unlock to edit** (it asks you to confirm); approving again makes it v2.
- Once an estimate has numbers, two buttons sit at the top: **Internal estimate** (shows cost, markup and margin, for us only) and **Customer estimate** (what the customer sees, no markup).
- After you approve, the project tells you what's next: **Build the contract**. The "Next up" line at the top of every project is now the one place that says what to do, with one button for it, instead of the same action showing in several places.
- The project's header buttons are trimmed to the ones you need right now. Occasional actions (Save as template, Duplicate project, Mark as test, Void) are under **More**.
- **Overview** has a **Documents and PDFs** card with one-click shortcuts to everything the tool has made for the project: the **Internal estimate** and **Customer estimate** (draft or approved), the **Contract packet** and the signed contract, **Elevations**, every **Invoice** (open ones first) and each **Change order**. Each opens the same print or save PDF view as on its own tab.
- **Overview** is now a quick dashboard: **Estimate** status, **Contract** (and the signed contract), **Invoices** with the open and paid ones as links, **Change orders**, and **The build** as the project moves along. The project cost summary and the design and emails cards stay.
- **The five steps at the top and the tabs now share colors.** Design (amber) covers **Cabinets** and **Elevations**; Estimate & contract (green) covers **Estimate** and **Contract**; Order & deliver (blue) covers **Change orders**, **Invoices** and **Shipping**. Overview, Documents and Activity are neutral. The step you're working in is underlined, and the tabs for the project's current step are tinted.
- **The red box is gone from the contract and the elevation pages.** The "Preliminary drawings: 5 of 7 quoted cabinets shown…" and "Elevations to follow" boxes no longer print. The agreement's own wording still says final elevations will follow when you send with drawings incomplete or choose **To follow**.
- **Signing outside the tool** no longer offers Dropbox Sign or DocuSign. The choices are now **Emailed PDF** and **Paper, in person**. Contracts already recorded with the old choices still show them.
- **Printing the contract:** the signature block (printed names, dates) and the footer no longer split onto a second page when you print from the system dialog. The agreement prints a little tighter so it stays on one page.
- Reload the page (close old tabs) to get this.

## Dec 11, 2026 · v2.18.0 · page fingerprint 7951b8d6…d21c
**Payment dates that follow delivery, elevations that are optional, and fillers with their size**
- Each payment on a project can now be due **On signing**, **On delivery** or **On a date**. A payment due on delivery follows the project's delivery date, so a single "pay on delivery" order is no longer dated on the day it was signed. New plan choice: **Paid on delivery**.
- After a contract is signed, use **Change delivery date** on the Contract tab when the timeline moves. Every unpaid payment due on delivery moves with it, and the reason is saved in Activity. In **Adjust schedule**, pick the rule per payment, or type a date to fix it.
- **Elevations** now start with a choice: **We create them**, **Customer's own**, **To follow** or **Not needed**. For the customer's own, upload what they brought (Documents tab, "Customer's elevations"), add a note, mark **Reviewed and accepted as provided**, and tick which files go into the contract. Nothing is edited.
- The contract no longer insists on elevations. **To follow** puts a red "Elevations to follow" line on the contract; **Not needed** sends it without any. The contract wording changes to match, so please read it before the first real use.
- **Fillers** (like a 3″ filler) now show their measurement on the elevation drawing.
- If you have the tool open, reload the page (close old tabs) to get this.

## Dec 10, 2026 · v2.17.4 · page fingerprint 7951b8d6…d21c
**Wholesale Cabinets quotations, and checking SKUs before they go in**
- **New project** can now read a Wholesale Cabinets **quotation** PDF, not only an order. Upload it under **Cabinets › The supplier's SKUs** and every line comes in with the price you pay (not the crossed-out list price).
- After you upload a supplier PDF, the SKUs it read are shown for you to check **before** anything is added: SKU, quantity, cost, and whether the lines add up to the PDF's subtotal. Use **Leave out** on a line that doesn't belong, then **Add these lines to the project**. If something looks wrong, choose **Not these, start over**.
- Markup and sales tax are set on the next step, **Price**, as before.
- If you have the tool open, reload the page (close old tabs) to get this.

## Dec 5, 2026 · v2.17.3 · page fingerprint 7951b8d6…d21c
**Change orders signed outside the tool**
- On a job's **Change orders** tab, **Add a signed change order** adds one that was written up and signed somewhere else (on paper, in the old quote tool, or by email). Enter what it's for, the total the buyer signed for (with the sales tax in it), the date signed and how, and upload the signed copy.
- It goes straight through as signed: the contract total goes up (or down, for a credit), it gets its own invoice due on the date signed, and the new delivery date applies if you entered one. The signed copy is filed under Documents.
- When you upload a signed copy for a change order made in the tool (**Paper or emailed PDF** › **Mark signed**), the date signed you enter is now kept, instead of the day you uploaded it.
- For Willow Creek's Change order 2, use **Mark signed** on its card (it's already in the tool), dated Nov 20.

## Dec 4, 2026 · v2.17.2 · page fingerprint 7951b8d6…d21c
**Fix: recording payments**
- **Record payment** no longer says a date "can't be in the future" for checks received after Nov 5. You can now record Willow Creek's Dec 1 check on **Invoice 2**.
- If a date really is in the future, the message now shows what today's date is.
- Reload the page (close old tabs) after the update.

## Nov 22, 2026 · v2.17.1 · page fingerprint 7951b8d6…d21c
**Fixes from staging**
- **Approving the drawings** in person or by email now works right after you press **Save version**. It no longer asks you to save a version you've already saved.
- **E-signing:** the customer's signing page now shows the document with its initial boxes, and **Start** takes them to the first one. If you sent a signing link before this update, **send it again** so the customer gets one that works.
- **The logo shows in sent emails** again, under your name and above the shop line.

## Nov 21, 2026 · v2.17.0 · page fingerprint 7951b8d6…d21c
**Invoices & payments, like TJ's**
- A new **Invoices & payments** page under Company books shows what to do next on every signed job (invoices to issue or send, packages for finance, payments to verify, receipts to send, anything overdue) and traces each invoice from issued to paid.
- Payments are now **verified** by someone with full access other than the person who recorded them. Card and ACH receipts can go right away; check and cash receipts go once the payment is verified.
- Close-out also waits on payments to verify and on the package to finance.

**Starting a project**
- Only the customer and a project name are needed to start. Who signs, their email, the install address and the install date can wait until the contract, so an estimate or design is never held up. Review shows what's ready and what's still to add.

**A price book, and an estimate Review like TJ's**
- A new **Price book** under Company sets the markup for each kind of cabinet and part (wall, base, sink base, vanity, panels, fillers, toe kick and more), any **special SKUs**, and the **target** and **minimum margin**. Each kind shows what past jobs sold it at. Set each one, or press **Keep** to confirm the suggestion; the page counts how many are done.
- New estimate lines take their markup from the price book. Lines already on a job keep theirs.
- The estimate's **Review** now starts with **Approve**, shows the total, our cost and the margin against the target, groups what to check (elevations, price book, margins, math) with a button to fix each, and lists every line with its cost, markup, price and margin.
- You can now **approve the estimate right from the contract's Price and scope step**, so a contract is never stuck waiting on it. The estimate also has a **Review and approve** button at the top.

**Emails that sound like us**
- Every customer email has been rewritten to be warm and clear, and ends with your name, the Fremont Makers logo and the shop line under it.

**A darker sidebar** in Juniper Shadow, for contrast.

## Nov 20, 2026 · v2.16.0 · page fingerprint 03217c9b…fd41
**Wholesale Cabinets emails go on their jobs by themselves**
- Order confirmations and shipment emails from Wholesale Cabinets, forwarded from hello@fremontmakers.com, arrive in the **Inbox** at the top of the **Shipping** page.
- When the job is certain (the order # is already on it), the email is filed there by itself and the job's log says so.
- Anything else waits under **Needs a job**, with a suggestion like "Looks like Willow Creek Estates" and **File on …**, or a job picker. **Not for a job** sets it aside; **Put back** brings it back.
- Waiting emails show in the sidebar **Shipping** count and on **Today**.
- Only email from Wholesale Cabinets is read. Card and payment details are never kept.

**Shipping, receiving and damage claims**
- Every job has a **Shipping** tab: drop in or paste the Wholesale Cabinets email, or type the order # yourself. Saving the first order records the factory order.
- **Receiving** works on a phone: the rules at the truck, a photo of the bill of lading, **Received** starts the 5-day inspection window, then check off each color group or line.
- **Report damage or a missing item** any time. It builds one claim per order with photos. **Print the claim packet**, **Email it to Wholesale Cabinets** (you attach and send it), then **Mark submitted** and follow the replacement through to **Close the claim**.
- One status line on the job, the order board and the Shipping tab ("In transit · Old Dominion PRO …", "inspect by Nov 10"). Open claims stop close-out until they're closed.
- The **Shipping** page lists what's arriving, what to inspect and open claims. Four new customer emails cover shipped, at our shop, replacements coming and replacements in.

**Change orders end in Finalize**
- The last step of **New change order** is **Finalize**. The change order then shows **1. Download the invoice** and **2. Get it signed** (**E-sign in the tool** or **Paper or emailed PDF**).
- Who signs (buyer name and email, who countersigns, salesperson) is right there, and mistakes are flagged before you send. **Fix a mistake** pulls back a request that's out so you can send it again.

**Cleaner invoices and change orders**
- They look like the original Fremont Makers change order: the logo centered, a large title, details in two columns, totals at the right ending in **Amount due this invoice**.
- Cabinet lines are grouped by color, and each shows the SKU and what it is ("Wall cabinet 30″ wide, 42″ tall").

**Cabinet colors**
- **+ Design** and the Elevations sketch pick a color from chips: the 88 colors on fremontmakers.com/catalog. **+ Add a color** searches the catalog or makes your own, and it goes on the list for everyone.

**What to do:** reload the Project Builder and close old tabs. Your existing jobs, payments and signed copies are unchanged.

## Nov 19, 2026 · v2.15.0 · page fingerprint 3be360e7…d18b
**Starting something new**
- The top of the menu has **Start: + Project** and **+ Design**. **+ Design** opens a new design, ready to draw.

**Getting around**
- Click anywhere on a project's row to open it (and on rows in Customers, Pipeline, Job balances and Job P&L). No more **Open** button.
- The search box just says **Search**. Press / to jump to it.

**The design on the Overview**
- Projects with drawings show **The design** on the **Overview**: a 3D view of the room, the other rooms' floor plans, the finish, and whether the customer approved it. **Open the drawing** takes you to Elevations.

**Emails to the customer**
- The **Overview** has **Email the customer**. It suggests the email that fits where the job is (contract ready to sign, signed, invoices, payment received, cabinets ordered, delivered, thank you and more), fills in names, amounts and dates, and opens it in your mail app or copies it.
- **Company › Email templates** has the wording for all ten. Anyone with Full access can change it; **Go back to the original wording** undoes it.
- Signing emails and **Send to customer** on Invoices use the same wording.

**Change orders and the order board**
- **New change order** opens at the top of the Change orders tab, not below the ones already there.
- On the **Order board**, a job that can't move yet says why (like a balance still open) with a button to fix it, such as **Record the final payment**, which opens that invoice ready to record.

## Nov 19, 2026 · v2.14.0 · page fingerprint 00d9d980…2bec
**Order board**
- **Projects › Order board** shows every signed job by where it is: Contract signed, Deposit paid, Factory ordered, Delivered, Final payment, Complete.
- Drag a card to the next column, or click **Move to…**. It runs the same checks as the job page (no factory order before the deposit, no final payment with a balance open) and logs every move.

**What we actually paid**
- On the **Invoices** tab, **Upload supplier invoice** reads the supplier's PDF. Check what each line was for, then **Add costs**. Or **Add a cost by hand**.
- You'll see the quoted cost, what you actually paid, the margin, and how far over or under the estimate the job came in. **Job P&L** uses what you actually paid once it's logged.

**Closing out a job**
- Once a job is delivered, the **Overview** has a **Close out** card: a final billing check, then **Close out the project**.
- **Open the handoff packet** to print for the customer: what was installed, their warranty and when it runs through, how to care for the cabinets, how to reach us, and a code to leave a review. Save your review link on the card first.
- **Log the review** and **Add a referral**. **Start a project** from a referral fills in their name.

**Sales tax**
- On the **Estimate** tab, step 2: **Use the site address rate** looks up the rate with its state, county and city parts, or **Type a different rate…** with a reason (like a tax-exempt buyer).
- **What's taxed and what isn't** lists it line by line. Tax is on product only; assembly labor isn't taxed.
- Signed jobs keep the tax they were signed with.

## Nov 19, 2026 · v2.13.0 · page fingerprint 4f0b6471…a201
**Start a project your way**
- **New project** asks how to start: **the supplier's SKUs**, **Sketch first**, **From a design**, or **From a previous order**. A sketch or design skips pricing: draw it, get the customer's OK, then price it on the **Estimate** tab.
- **Projects › Designs** keeps cabinet layouts to start projects from. **Start a project from this design** copies it in.
- The customer approves the drawings in person, by email, or with an e-sign link (**Elevations** tab).

**Estimate, then contract**
- The **Estimate** tab goes step by step: Cabinets, Assembly and delivery, Extras and discounts, Review and approve. Review shows every line's margin; **Approve this estimate** before the contract.
- The **Contract** tab is now a builder: steps on the left, the agreement on the right as you type, anything missing in red, special conditions, and plans or photos attached as Exhibit A.

**Signing and invoices**
- The customer sees a short welcome, initials four highlighted sections, then signs. The signed copy shows the initials and both signatures.
- When the customer signs, whoever countersigns gets an email, and **Today** shows **Countersign**.
- Fully signed contracts issue their invoices (numbered like FM-2611-101-1, with the tax split). **Send to customer** and **Send to finance** (to Sara Thorp) walk you through it.

**Change orders**
- **Add additional products**: cabinets, hardware, anything; nothing on the order has to change.
- Builder orders: **The whole order** or **Every house**, as well as one house.
- **Upload SKUs** reads the Wholesale Cabinets PDF, even a scanned one, and adds every item; shipping fees go under Other charges.

**Every day**
- Each project shows five steps (Start · Design · Estimate & contract · Order & deliver · Close out) and **Next up**.
- **Today** on the Dashboard lists what to do. **Search** at the top of the menu (press **/**).
- A **Salesperson** on every project. Changes are never lost: a red **Not saved yet** shows if a save hasn't gone through.
- Elevations: drag an upper cabinet up or down. Invoices: **Add check #** where one's missing.

## Nov 12, 2026 · v2.12.0 · page fingerprint b2b6c059…042e
**Need an update? Tell Lindsay from any page**
- Spot something wrong, get stuck, or have an idea? Press **Need an update?** in the bottom-right corner of any page.
- Pick what kind it is, check that it's on the page you were on (the tool fills that in), and write a sentence. Add a screenshot if it helps, then press **Send to Lindsay**.
- Lindsay gets an email right away. Check on your request any time under **Company › Update requests**, where you'll see when it's being worked on or fixed, and any questions for you.

## Nov 9, 2026 · v2.11.1 · page fingerprint 4593832c…a22f
**The customer's signing page**
- A customer who opens their signing link sees only the document, the signing boxes and then a confirmation: "Signed. Thank you." It has no menu and no way into the Project Builder.
- Once everyone has signed, the customer's page shows **View or save your signed copy**.

**Change orders: add many cabinets at once**
- On the **Cabinets** step, next to **+ Add a cabinet**, there's **Upload SKUs** (the supplier's PDF or a spreadsheet) and **Paste SKUs** (one per line, like "W3042-SBW 2").
- SKUs already on the order or a supplier PDF come in with their price. Any others are listed under **Needs a unit cost**, with **Add with a cost** next to each.
- An uploaded supplier PDF is filed with that change order under **Documents**.

**Your data is safe in updates**
- Updates change the tool, never your jobs, payments, change orders, files or signatures.

## Nov 6, 2026 · v2.11.0 · page fingerprint 1532fc90…6704
**Signing contracts and change orders**
- **Send for signature** on the Contract tab gives the buyer their own link. Send it with **Email it from your mail app**, or **Copy link** to text it. The buyer reads, agrees and signs, then the Fremont Makers signer **countersigns**.
- The signed copy gets a **certificate page**: who signed, when, and from where. It's filed under **Documents**, and the job becomes Contracted.
- Reminders show on day 3 and day 7. Links stop working after 30 days.
- Signing somewhere else? Choose **Sign outside the tool**: save the PDF, send it your usual way, then upload the signed copy and press **Mark signed**.
- Change orders that charge or credit the buyer are sent for signature when you save them.

**Documents tab**
- Four sections: contract and invoices, change orders, supplier orders, and **supporting documents**.
- **Upload** plans, photos, specs and emails to any job. **Remove** hides a file but keeps it, and it can be restored.

**Change orders for every kind of change**
- Start from what happened: **Add**, **Swap**, **Remove / return**, **Backordered**, **Damaged**, **Our mistake** or **Other**.
- Add restocking fees, freight or credits, and set a new delivery date. Record supplier credits, withdraw a change order, and refund a credit.
