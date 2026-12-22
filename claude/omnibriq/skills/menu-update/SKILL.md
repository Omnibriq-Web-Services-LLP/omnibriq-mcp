---
name: menu-update
description: Update a restaurant's live Omnibriq menu from a price list, pasted text, spreadsheet or photos. Use when someone wants to change prices, add dishes or replace a menu.
---

# Update a restaurant menu

Guests see menu changes straight away, so always review before applying.

## A few changes

1. Call `get_menu` to see the current items and prices.
2. Call `update_menu_items` with `dryRun: true`.
3. Show what is new, which prices change (old and new), and anything that looks wrong.
4. After a clear yes, call it again without `dryRun`.

## A whole menu

1. Call `import_menu` with the text, CSV or page images. It returns a draft and changes nothing.
2. Show the review: new items, price changes, items on the live menu that the list does not mention, and warnings about prices that could not be read. Ask for any missing price; never guess one.
3. After a clear yes, call `apply_menu_import`. If the person corrected anything, pass the corrected `items`.

Leave `hideMissing` off unless the person confirms the list is the complete menu. It switches off every live item the list does not mention.
