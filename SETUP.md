# Homegirl setup

Homegirl is a personal dashboard that runs as a web app on your iPhone's home screen. Everything you enter is stored only on your phone.

You'll do three things once:

1. Put the app online (free).
2. Add it to your home screen.
3. Build two shortcuts in Apple's Shortcuts app: one for syncing and one for the morning rundown.

---

## 1. Put the app online (free)

The folder needs to be served over **https**. Two free options:

**GitHub Pages**
1. Sign in at github.com (or create a free account) and create a new **public** repository, for example `homegirl`.
2. Click **Add file → Upload files** and drag in everything in this folder, including the `vendor` folder. Then commit.
3. Go to **Settings → Pages**. Under "Build and deployment," pick **Deploy from a branch**, choose `main` and `/ (root)`, then save.
4. After a minute your app is live at `https://YOUR-NAME.github.io/homegirl/`.

The repository's *code* is public, but your *data* never leaves your phone. The code holds no personal information.

**Netlify**
1. Sign in at app.netlify.com (free account).
2. Go to **Sites → Add new site → Deploy manually** and drag this whole folder onto the page.
3. You'll get an address like `https://something.netlify.app`, which you can rename.

## 2. Add it to your home screen

1. Open your app address in **Safari** on your iPhone.
2. Tap **Share → Add to Home Screen** and keep **Open as Web App** on. Name it what you like.
3. Open it from the home screen. It runs full-screen and works offline.

> Home-screen apps keep their own storage, separate from Safari. Use the home-screen icon from now on, and use **Settings → Export backup** now and then.

## 3. Shortcut 1: "Homegirl Sync"

This shortcut runs when you tap **Sync** in the app, or automatically when you open the app, if that setting is on. It:

- puts your dated to-dos into Reminders
- saves upcoming verses for the morning rundown
- reads Health and Calendar
- copies the result so the app can bring it in

In the Shortcuts app, tap **+** and name the shortcut exactly **Homegirl Sync**. That name must match **Settings → Shortcut name** in the app. Then add these actions in order. Search for each action by its name.

**A. Read what the app sent**
1. **Get Dictionary from Input**, with Input set to *Shortcut Input*. In the shortcut's details (ⓘ), turn on **Receive input from: Text**.

**B. Add new to-dos to Reminders**
2. **Get Dictionary Value**: get the *Value* for key `reminders` from *Dictionary*.
3. **Repeat with Each** item in *Dictionary Value*:
   - **Get Dictionary Value** `title` from *Repeat Item*. Then add two more **Get Dictionary Value** actions for `due` and `id`, also from *Repeat Item*.
   - **Get Dates from Input**, with Input set to the `due` value.
   - **Get Dictionary Value** `alert` from *Repeat Item*.
   - **If** the `alert` value *is* `1`:
     - **Add New Reminder** with these settings:
       - Title: the `title` value
       - List: **Homegirl** (create this list in Reminders first)
       - Due Date: *Dates*
       - Notes: `lb:` followed by the `id` value
       - **Alert**: on, at the due time
   - **Otherwise**: add the same **Add New Reminder** action with **Alert** off. These are to-dos with a date but no time.
   - **End If**

   Undated to-dos aren't sent to Reminders.
4. **End Repeat**

**C. Remove to-dos you've finished in the app**
5. **Get Dictionary Value** `remove` from *Dictionary* (step 1's output).
6. **Repeat with Each** item in it:
   - **Find Reminders** where *List* is *Homegirl* and *Notes* contains *Repeat Item*.
   - **Remove Reminders**: *Reminders*. iOS may ask you to allow this the first time.
7. **End Repeat**

**D. Save verses for the morning rundown**
8. **Get Dictionary Value** `verses` from *Dictionary* (step 1's output).
9. **Save File**: save *Dictionary Value* to the **Shortcuts** folder in iCloud Drive as `homegirl-verses.json`. Turn **Ask Where to Save** off and **Overwrite If File Exists** on.

**E. Read Apple Health**
10. **Find Health Samples** where *Type* is *Steps* and *Start Date* is *Today*. Follow it with **Calculate Statistics**: *Sum* of *Health Samples*. Rename the result *Steps*.
11. *(Optional)* Repeat step 10 with *Active Energy* and rename the result *Energy*.

**E2. Read your workouts**

This feeds the Exercise card. It includes workouts from your Apple Watch, the Fitness app, and apps like Strava, Peloton or Nike Run Club if they save to Health. Action names can differ a little between iOS versions.

- **Find Health Samples** where *Type* is *Exercise Minutes* (Apple Exercise Time) and *Start Date* is *Today*. Follow it with **Calculate Statistics**: *Sum*. Rename the result *Exercise*.
- **Find Health Samples** where *Type* is *Workouts* and *Start Date* is in the last *7 days*. Rename the result *Workouts*.
- **Repeat with Each** item in *Workouts*. Inside the loop, add a **Dictionary** with these keys:
  - `type`: *Repeat Item → Workout Type*
  - `start`: *Repeat Item → Start Date*, formatted as **ISO 8601** with time included
  - `min`: *Repeat Item → Duration*, in minutes
  - `mi`: *Repeat Item → Total Distance*, in miles (leave it blank for workouts without distance)
- **End Repeat**. Rename *Repeat Results* to *WorkoutList*.

If your iOS version doesn't offer *Workouts* as a type, skip the last three bullets. Instead, log workouts in Homegirl with **Log a workout** on the Exercise card: pick the type and add minutes (and miles if it applies). Your exercise minutes from Health still sync, and the card nudges you to log what you did.

**F. Read your calendar**
12. **Find Calendar Events** where *Start Date* is in the next *7 days*. Set the date range to begin at the start of today.
13. **Repeat with Each** item in *Calendar Events*:
    - **Dictionary** with these keys:
      - `title`: *Repeat Item → Title*
      - `start`: *Repeat Item → Start Date*, formatted as **ISO 8601** (tap the variable, then Date Format: ISO 8601, Include Time: on)
      - `end`: *Repeat Item → End Date*, also formatted as ISO 8601
      - `allDay`: *Repeat Item → Is All Day*
      - `cal`: *Repeat Item → Calendar*
14. **End Repeat**

**G. Send it back**
15. **Dictionary** with two keys:
    - `health`: itself a Dictionary with keys `steps` (*Steps*), `energy` (*Energy*) and `exercise` (*Exercise*)
    - `ok`: `1`
16. **Set Dictionary Value**: set `events` to *Repeat Results* (from step 14) in *Dictionary* (from step 15). Then add one more **Set Dictionary Value**: set `workouts` to *WorkoutList* in the same Dictionary.
17. **Base64 Encode** the *Dictionary*. Set **Line Breaks** to **None**.
18. **Copy to Clipboard**: *Base64 Encoded*.

**Using it**
1. Tap **Sync** in the app. Shortcuts opens and runs.
2. Switch back to Homegirl and tap **Bring in** on the blue banner.
3. Tap **Paste** when iOS asks.

The first run asks for permission to read Health, Calendar and Reminders. Allow each one.

> **Tip:** If you'd rather open Homegirl in Safari than as a home-screen web app, you can replace step 18 with **URL Encode** followed by **Open URLs** `YOUR-APP-ADDRESS#sync=` + *URL Encoded Text*. Your data then arrives without pasting. This only works in Safari, because iPhone always opens links in Safari, never in home-screen web apps.

## Shared sync: iPhone + Mac, no pasting

This gives your iPhone and Mac one shared copy of your Homegirl data, kept in a free private database. It also lets the Homegirl Sync shortcut run on its own in the background. About 20 minutes, once.

### A. Make the free database (Supabase)
1. Go to **supabase.com**, click **Start your project**, and choose **Continue with GitHub**.
2. Click **New project**:
   - **Name:** `homegirl`
   - **Database password:** click **Generate** and save it somewhere. Homegirl doesn't need it.
   - **Region:** East US
   - Click **Create new project** and wait a minute or two.
3. In the left sidebar, open **SQL Editor**, then click **New query**. Open **supabase-setup.sql** (in this folder), copy all of it, paste it in, and click **Run**. You should see "Success. No rows returned."
4. Collect two values:
   - **Project URL**, which looks like `https://abcd1234.supabase.co`. It's under the **Connect** button at the top of your project, or **Project Settings → Data API**.
   - **Publishable key**, which starts with `sb_publishable_`. It's under **Project Settings → API Keys**.

The publishable key is designed to be public. Your data is protected by a private **vault key** that Homegirl creates and keeps only on your devices and in your shortcut. Without it, the database returns nothing.

### B. Connect your iPhone
1. In Homegirl, go to **Settings → Set up shared sync**.
2. Paste the **Project URL** and **Publishable key**, then tap **Connect**.
3. It says **Connected** and uploads your current data. This first device's data becomes the shared copy.

### C. Connect your Mac
1. On your iPhone, go to **Settings → Shared sync is on → Copy connection code**. Get the code to your Mac with Notes, AirDrop, or by pasting on the Mac (copy and paste works across your Apple devices).
2. On your Mac, open Homegirl in Safari and choose **File → Add to Dock** to get its own app window.
3. In that window, go to **Settings → Set up shared sync**, paste the code into **Connection code**, and click **Connect**.

The Mac replaces whatever it had with your shared data. From then on, changes on either device show on the other within about a minute while Homegirl is open.

### D. Update the Homegirl Sync shortcut (it now talks to the database)
In Homegirl on your iPhone, open **Settings → Shared sync is on**. The **Copy project URL**, **Copy publishable key** and **Copy vault key** buttons there make the next steps easier.

**At the top:**
1. Add **Get Contents of URL** and drag it to the very top, above *"Get dictionary from Shortcut Input"*.
   - **URL:** your project URL followed by `/rest/v1/rpc/hg_get`, for example `https://abcd1234.supabase.co/rest/v1/rpc/hg_get`
   - Tap the arrow to show more options and set **Method** to **POST**.
   - **Headers:** add one, with key `apikey` and your publishable key as the value.
   - **Request Body:** **JSON**. Add two **Text** fields: `k` set to your vault key, and `n` set to `to_phone`.
2. On *"Get dictionary from **Shortcut Input**"*, tap **Shortcut Input → Clear**, then pick **Contents of URL**.

**At the bottom:**
1. Delete **Get text from Dictionary** and **Copy Text to clipboard**.
2. Add **Get Contents of URL**:
   - **URL:** your project URL followed by `/rest/v1/rpc/hg_put`
   - **Method:** **POST**
   - **Headers:** `apikey` = your publishable key
   - **Request Body:** **JSON**, with three **Text** fields:
     - `k` = your vault key
     - `n` = `from_phone`
     - `d` = choose **Select Variable**, then tap the bubble on *"Set **events** to EventList in Dictionary"*

**Test it:** tap **▶** in the editor. Then open Homegirl. Within a few seconds you'll see *"iPhone data ✓ … steps · … events"*.

### E. Make it run by itself
In Shortcuts, go to **Automation → + → Create Personal Automation**. Add one automation for each of these, and set each to **Run Immediately** with **Notify When Run** off, running **Homegirl Sync**:
- **Alarm → Is Stopped** (your morning alarm)
- **Time of Day:** for example 12:00 PM and 6:00 PM (one automation per time)
- **Charger → Is Connected** (nightly)

iPhone keeps Health locked while the phone is locked, so a run while it's locked may skip Health that time. Calendar and Reminders still update. Alarm and charger triggers usually happen while you're using the phone.

The **Sync** button in Homegirl still works when you want fresh numbers right now. It runs the shortcut, with no pasting.

Supabase's free plan pauses projects after about a week with no activity. Daily syncs keep it active.

## 4. Shortcut 2: "Morning Rundown"

1. **Get File** `homegirl-verses.json` from the Shortcuts folder. Turn **Error If Not Found** off.
2. **Get Dictionary from Input** with *File* as the input.
3. **Format Date**: *Current Date*, custom format `yyyy-MM-dd`.
4. **Get Dictionary Value** for key *Formatted Date* in *Dictionary*. Rename the result *Verse*.
5. **Find Reminders** where *List* is *Homegirl*, *Is Not Completed*, and *Due Date* is *before* the end of today (this includes overdue items). Sort by Due Date.
6. **Get Name** of *Reminders*. Follow it with **Combine Text** using *New Lines*. Rename the result *Tasks*.
7. **Find Calendar Events** where *Start Date* is *Today*.
8. **Repeat with Each** event:
   - **Text**: *Start Date* (formatted as a short time) `·` *Title*
9. **End Repeat**. Follow it with **Combine Text** using *New Lines*. Rename the result *Events*.
10. **Show Notification**:
    - Title: `Good morning`
    - Body: *Verse*, a blank line, `To-dos:`, *Tasks*, a blank line, `Today:`, *Events*

Then go to **Automation → + → Time of Day**. Choose, say, 6:45 AM daily, select **Run Immediately**, and pick **Morning Rundown**.

The notification appears as coming from Shortcuts. Tap and hold it to read the whole thing.

## Weather

The **Weather** card follows your location, shown as the 📍 chip, with **Bed-Stuy** saved one tap away. Tap **+** on the card to search for and add more places, like a city you're traveling to.

The first time, your iPhone asks whether Homegirl can use your location. Choose **Allow While Using App**. If you say no, the card shows Bed-Stuy instead.

To remove places, turn off **Follow my location**, or switch units, use the card's ••• menu. Weather comes from Open-Meteo, which is free and needs no key, and refreshes every 15 minutes while the app is open.

## 5. Train times

The **Trains** card is pinned to **Gates Av (J/Z)**. It shows the next trains toward Manhattan first, then toward Jamaica.

Tap **📍 Nearby stations & search** at the bottom of the card to see live trains at the stations closest to you, or to search any station by name. Tap **Pin** on a station to add it to Today as its own Trains card. It uses the MTA's free live feed, so there's no key to set up. It refreshes every 30 seconds while the app is open.

To add another station:
1. Tap **+ → New widget → Train times**.
2. Enter the station's ID (for example, Bedford Av is `L08`) and pick its lines.

Station IDs are in the MTA's station list at data.ny.gov (search "MTA Subway Stations", column *GTFS Stop ID*).

## 6. Packages

1. Create a free account at **ship24.com**.
2. Copy your API key from **Dashboard → Integrations → API keys**.
3. In the app, paste it under **Settings → Ship24 API key**.
4. Tap **Add** on the Packages widget and enter a name and tracking number.

Status refreshes about once an hour while the app is open, and you can tap a package and choose **Check now** anytime. The free plan covers **10 new packages a month**. Delivered packages drop off the list after 3 days.

Without a key, the widget still works as a list with a button that opens the carrier's tracking page.

## 7. Strava (optional)

Strava's API now needs a Strava subscription. Without one, you don't need this section: if the Strava app saves your workouts to Apple Health, they reach the Exercise card through the sync shortcut. To turn that on, open the Strava app, tap your profile, then **Settings → Applications, Services, and Devices → Health** (the menu names may differ a little in your version).

With a subscription, here's how to connect directly:

1. On a computer, go to **strava.com/settings/api** and create an application. Name it anything, for example "Homegirl".
2. For **Authorization Callback Domain**, enter your app's domain with no `https://` and no path, for example `yourname.github.io`.
3. Copy the **Client ID** and **Client Secret** into **Settings → Strava** in the app.
4. Tap **Connect Strava** and approve.

If Strava brings you back to Safari instead of your home-screen app, the page shows a link. Copy it, open Homegirl from your home screen, and use **Settings → Strava → Paste Strava link**.

The Exercise widget shows this week's workouts, miles and active time, plus your latest activities. Trends shows weekly distance. Your Strava secret is stored only on your phone.

## 8. Personal and work

The **Personal | Work** switch in the Productivity section changes two things:
- **To-dos:** new to-dos go to whichever side is selected. You can move one from its edit screen.
- **Client cards (Work):** on the Work side, to-dos are organized into a stack of color-coded client cards.
  - Tap a card to open it, and tap it again to close it.
  - Tap **Add client** to make a new card.
  - Open a card and tap ••• to rename it, change its color or move it in the stack.
  - When client to-dos go to Reminders, the client's name is added in front, for example "Acme Corp: Send Q4 deck".
- **Calendar:** list your work calendars, by the names your iPhone uses, under **Settings → Work calendars**. Events from those calendars show on Work, and everything else shows on Personal. After your first sync, Settings lists the calendar names it found.

## 9. Stock prices

1. Get a free API key at **finnhub.io** (sign up, then copy the key from the dashboard).
2. In the app, go to **Settings → Finnhub API key** and paste it.
3. Add symbols to the Stocks widget (••• → Symbols).

Prices refresh when you open the app, at most every 10 minutes, or when you tap **Refresh**. They're for keeping an eye on things, not for trading.

## Updating the app later

Replace the files on GitHub or Netlify. The app picks up the new version the next time it's opened with a connection, so you may need to open it twice. Your data isn't touched.
