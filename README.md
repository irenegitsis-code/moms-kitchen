# Mama's Kitchen – how to put it online

You need a laptop (Mac or Windows) for this, once. About 10 minutes.

## 1. Before you start (in the Firebase console)
- Authentication → Sign-in method → **Google** is switched on
- **Firestore Database** is created (europe-west3, production mode)

## 2. Who can do what (already filled in)
`firestore.rules` already holds the whole family's email addresses.
Only Mama (carolyngitsis@gmail.com) can add, change or delete recipes.
TEST PHASE: Irene can too. When testing is done, delete `'irenegitsis@gmail.com'` from the "mama()" line
(not from the family list!) and run `firebase deploy` again.

## 3. Install the Firebase tool
1. Install Node.js (the "LTS" version) from https://nodejs.org
2. Open **Terminal** (Mac) or **PowerShell** (Windows) and type:

       npm install -g firebase-tools

   (On a Mac, if it says "permission denied": `sudo npm install -g firebase-tools`)

## 4. Put it online
In the terminal, go into this folder (type `cd `, then drag the folder into the window, press Enter), then:

    firebase login
    firebase deploy

When it's done it shows the link: **https://mama-kitchen-5d9ba.web.app**

## 5. On everyone's devices
- The first time someone signs in, the app asks **"Who are you?"**. Tap your own name once.
- **Laptop:** open the link, sign in with Google. Bookmark it.
- **iPhone:** open the link in Safari → Share button → **Add to Home Screen**.
- **Android:** open in Chrome → ⋮ menu → **Add to Home screen** / **Install app**.

## Changing something later
Edit the files, then run `firebase deploy` again in this folder.
Adding a person: edit `firestore.rules`, then `firebase deploy`.
