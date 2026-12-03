# Admin Guide — Managing Gaaba Sport Without Code

Everything on the public site is editable from the admin dashboard. You never need to change code to update products, prices, images, text, catalogs or orders.

- **Admin URL:** `/admin` (for example `https://yourdomain.com/admin`)
- **First login:** use the owner account printed by `npm run setup`, then change the password immediately under **System → Admin users**.

---

## Dashboard

The dashboard shows:

- **Revenue**, **average order value**, **customers** and **catalog downloads**
- **Sales** and **catalog download** charts for the last 14 days
- **Recent orders** with a link to each order
- **Low stock** products (threshold set in Site settings)
- **Best sellers** and **orders by status**
- Counts of reviews awaiting approval and unread messages

A red badge on the bell icon shows unread notifications (new orders, low inventory, reviews, messages).

---

## Products

**Catalog → Products**

| Field | Notes |
| --- | --- |
| Product name, URL slug | The slug is generated from the name and can be edited. |
| SKU | Must be unique. |
| Badge | Short label such as `Best Seller`, `Sale`, `New`. |
| Short tagline, description | Shown on the product page. |
| Category | Choose one of the nine categories. |
| Stock level | `0` shows “Out of stock” and blocks checkout. Low stock raises a notification. |
| Price, sale price | Leave sale price empty if the product is not on sale. |
| Photos | First photo is the main image. Drag with the arrows to reorder. Upload JPG/PNG/WebP. |
| Sizes | Comma separated, for example `10 oz, 12 oz, 14 oz`. |
| Colours | Name plus hex colour; shown as swatches. |
| Specifications | Label/value rows shown in the specification table. |
| Delivery note | Optional line on the product page. |
| Visible in store | Uncheck to hide the product without deleting it. |
| Featured, New arrival | Controls homepage placement. |

Row actions: **Duplicate** (creates a hidden copy), **Edit**, **Delete**. Use the search box and the category / visibility / featured filters to find products.

---

## Categories

**Catalog → Categories** — names, slugs, descriptions, images, homepage featuring and sort order. The category list drives the shop navigation, homepage collection tiles and footer links.

---

## PDF catalogs

**Catalog → PDF catalogs**

Each catalog has a title, description, version, cover image, visibility and featured flag.

- **Generated from products** — choose a product filter (`All products`, a category, `Gym Equipment + Punching Bags`, `Sale items`, `Wholesale`) and save. The PDF is rebuilt automatically. You can also click **Regenerate PDF** at any time.
- **Upload your own PDF** — use the **Upload PDF** field. Uploaded files are kept as-is and are never overwritten by regeneration.
- **Featured** — the featured catalog is highlighted on the homepage and the `/catalogs` page.
- **Visible** — uncheck to remove a catalog from the public site.
- **Downloads** — the list shows how many times each catalog has been downloaded; the dashboard charts daily downloads.

Catalogs are listed newest first by publish date.

---

## Orders

**Sales → Orders** — search by order number, customer name or email, and filter by status.

Open an order to update:

- **Order status:** pending → confirmed → shipped → delivered (or cancelled)
- **Payment status:** unpaid, awaiting transfer, paid, refunded
- **Carrier and tracking number** (shown to the customer on the order page)
- **Internal notes**

Every status change is recorded in the order history and emails the customer (the email is also stored in the outbox). Cancelling an order returns the items to stock.

---

## Discount codes, campaigns, bundles

- **Discount codes** — percentage or fixed amount, minimum order, usage limit, start and expiry dates. Customers enter the code in the cart or at checkout.
- **Campaigns** — announcement bar, homepage band or shop banner, with optional image, button and linked discount code.
- **Bundles** — pick the products and quantities, set the bundle price; the regular total is calculated automatically and the saving is shown.
- **Kit levels** — the training levels offered in **Build Your Kit** (Beginner, Amateur, Pro, Coach / Gym).

---

## Content

| Section | What you control |
| --- | --- |
| **Homepage banners** | Hero slides and promo tiles: eyebrow, headline, subtitle, background image, primary and secondary buttons |
| **Blog & training** | Articles with cover image, category, author, read time, publish date and visibility. Supports `##` headings, `-` lists, `>` quotes and `**bold**` |
| **Showcase** | Fighters, trainers, gyms, events and sponsors with role, location, stats, event date and link |
| **Reviews** | Approve, hide or feature customer reviews; product ratings recalculate automatically |
| **FAQs** | Questions and answers shown on the contact page |
| **Policies** | Shipping, returns, privacy and terms pages linked in the footer |

---

## People

- **Customers** — contact details, addresses, internal notes, password reset and account status. Order count and lifetime spend are shown in the list.
- **Messages** — contact-form enquiries with a status (new, read, replied).
- **Newsletter** — subscribers from the homepage and footer forms.

---

## System

### Site settings

All site-wide text and configuration:

- **Brand** — name, tagline, description, logo, light logo, favicon, currency, announcement bar, footer note
- **Homepage** — every section heading and subtitle
- **Contact** — phone, WhatsApp number and default message, emails, address, hours, map embed and map link
- **Social** — Instagram, Facebook, YouTube, TikTok, X
- **Shipping** — free-shipping threshold, standard and express rates and delivery estimates, international note
- **Payment** — enable cash on delivery, bank transfer and card; bank details; card note
- **SEO** — default title, description and social image
- **System** — low-stock threshold, wholesale discount percentage, tax rate, notification email

Click **Save settings** after making changes. The storefront updates immediately.

### Notifications

New orders, low inventory, new reviews and contact messages. Mark individual items or all as read.

### Admin users

Create accounts and assign a role:

| Role | Access |
| --- | --- |
| Owner | Everything, including admin users and the email outbox |
| Store Manager | All store resources except admin users |
| Content Editor | Homepage, blog, showcase, FAQs, policies, kit levels, catalogs, reviews |
| Support & Fulfillment | Orders, customers, reviews, messages, newsletter |

You cannot deactivate or delete your own account, and there must always be at least one active owner. Changing a password or role signs that user out of existing sessions.

### Email outbox

Every transactional email (order confirmations, status updates, password resets) is stored here. If SMTP is not configured, this is where you find password-reset links.

---

## Tips

- **Hide, don’t delete.** Uncheck “Visible in store” to take a product, banner or catalog off the site while keeping its data.
- **Images** are converted to JPEG and resized automatically. Use 4:3 or square photos at least 1200 px wide.
- **Promo codes** are not case-sensitive and are shown to customers only if you share them (for example in a campaign).
- **Reset the demo data** at any time with `npm run seed` (this also resets admin users to the environment defaults).
