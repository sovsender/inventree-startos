# InvenTree

## Documentation

- [InvenTree documentation](https://docs.inventree.org/en/stable/) — parts, stock, orders, labels and reports.
- [InvenTree API](https://docs.inventree.org/en/stable/api/) — for scripts and scanners.
- [InvenTree plugins](https://docs.inventree.org/en/stable/plugins/) — finding and installing plugins.

## What you get on StartOS

One **Web Interface** with the InvenTree web app and REST API. The database, background worker and file server are included. The web app also opens on phones, although InvenTree designs it for tablets and desktops.

## Getting set up

1. Run **Set Admin Password** and save the password.
2. Start InvenTree. The first start takes several minutes.
3. Open the **Web Interface** and sign in as `admin`.
4. If you use links, QR codes with addresses, or email, run **Set Primary URL** and **Configure SMTP**.

## The phone page

Open `/m/` on your server's address (for example `https://your-server/m/`) on your phone or PC and sign in with your InvenTree username and password. It is a simpler view of the same inventory. The back button returns you to the same place in a list. The first page shows the parts that are running low, with a button to add a new part. On a wide screen, such as a PC, search and the parts running low sit in a column on the left, and the part you choose opens on the right.

Open a part to see its stock level at the top, then three tabs: **Stock** (where it is, with take, add, count and move, and a new stock entry; a serial-numbered item can only be moved), **Suppliers** and **Prices**. The number on each tab says how many entries it holds. The category chip under the part's name opens that category.

Open a part to see where it is and to take, add, count or move stock, or to create a new stock entry:

- A new stock entry can have a supplier part (pick one, or create one there, including a new supplier if yours is not listed; a name that is already in the list uses that supplier) and a purchase price. The price is in your server's default currency, which you change under **Admin Center > Pricing**. If the supplier part comes in packs, the page asks whether your number is packs or individual items (items is preselected); with packs, the price is per pack. The page puts new stock in your stock location when you have just one.
- Set the part's **low-stock level**, which decides when it appears on the first page (until you set one, a part never counts as low), and its **maximum stock**.
- On the **Suppliers** tab, see the part's suppliers (supplier, SKU, pack size, a link to the supplier's page, and any price breaks) and add a price break to a supplier part with **Price break**. On the **Prices** tab, the price history lists the purchase prices from your stock entries, newest first, with the latest, lowest and highest price. A price is per item, so a price entered per pack shows divided by the pack size.
- **Edit** the part with the pencil icon: name, description, category, picture, and whether it is active, purchaseable, consumable or locked. A part you turn off (inactive) leaves the running-low list, but search still finds it so you can turn it back on. Keep **Purchaseable** on for parts you buy, because a part that is not purchaseable cannot get a new supplier part.

Users other than `admin` need the **Change** permission for stock in their group to take, add, count or move stock, and the **Add** permission to create new entries.

You can also search parts and browse categories. Taking everything from a stock entry asks you to confirm, because InvenTree then removes the empty entry. To keep it on your home screen, use your browser's **Install app** or **Add to Home Screen** option, which needs a secure (https) connection your phone trusts. The normal web interface is unchanged.

## Printing labels

Run **Print Labels**, pick the sheet and parts (or type part numbers), and enter how many labels are already used on the sheet. Download the PDF and print it at actual size.

## Moving from another InvenTree

1. On the old server, run `invoke backup`. Collect the newest database and media files, and `plugins.txt` if you use plugins.
2. Stop InvenTree here, then run **Import InvenTree Backup** and upload the files. This replaces everything here.
3. Start InvenTree and sign in with your old accounts. API tokens come across too.
4. Point scripts and scanners at the new address. Over HTTPS they need to trust your server's root certificate.

Do not use both servers at once, or stock counts will differ.

## Barcode scanning plugin

If you use `inventree-continouous-stock-adjustment`, pin its version in `plugins.txt` (`inventree-continouous-stock-adjustment==0.3`) before importing. StartOS adapts that version to this InvenTree.
