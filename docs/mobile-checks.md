# Mobile checks for Turno Plan

Use the same HTTPS deployment URL on each phone. Record the device, OS version, browser, URL and result for each check. Use sample shifts in an empty browser profile. Restoring a backup replaces the data for that site in the current browser.

| Check | Steps | Expected result |
| --- | --- | --- |
| Shift type | Open Manage shift types. Create a shift called Guard, set 22:00 to 06:00, select a color, expand the icons and pick one near the bottom. | Each selection stays visible without jumping back to the top. The saved shift keeps its hours, color and icon after a reload. |
| Optional time | Add a note from a calendar day. Set 10:15, change only the minutes to 37 and save. Repeat from Add → Note. | Both notes show 10:37. Changing minutes leaves the hour intact. |
| Backup | In Settings, download a backup. Add a temporary note, select the saved file and cancel the confirmation. Select the same file again and confirm. | Cancel keeps the temporary note. Confirm returns to Month, removes the temporary note and retains the original shifts and notes after reload. |
| Device transfer | Transfer the JSON file to the second device. Open the same site, restore the file and reload. | The second phone shows the saved schedule. Subsequent edits stay on the device where they were made. |
| Layout | Try pinching and double-tapping the page, then open the shift editor, rotate the phone and focus a text field. | The page stays at its initial scale. A pinch does not switch months. Fields and the save button remain reachable by scrolling. |
| Reminder | If the browser supports notifications, allow them and create a note two minutes ahead with a one-minute reminder. Keep the page open. | A single notification appears before the event. Reopening the page does not repeat it. Record unavailable permissions separately. |
