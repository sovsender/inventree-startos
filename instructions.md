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

Open `/m/` on your server's address (for example `https://your-server/m/`) on your phone and sign in with your InvenTree username and password. It is a simpler view made for phones. The first page shows the parts that are running low, with a button to add a new part. Open a part to see where it is and to take, add, count or move stock, create a new stock entry (with an optional supplier part, which you can create there, and a purchase price; the page puts new stock in your stock location when you have just one, if the supplier part comes in packs, the page asks whether your number is packs or individual items (items is preselected), and with packs the price is per pack; the price is in your server's default currency, which you change under Admin Center > Pricing), or set its **low-stock level**, which decides when it appears on the first page (until you set one, a part never counts as low). You can also search parts and browse categories. Taking everything from a stock entry asks you to confirm, because InvenTree then removes the empty entry. To keep it on your home screen, use your browser's **Install app** or **Add to Home Screen** option, which needs a secure (https) connection your phone trusts. The normal web interface is unchanged.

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
