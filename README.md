# MailBroom

A Tinder-like email hygiene software that is locally run for any SMTP/IMAP inbox, allowing you to review and unsubscribe from unwanted Gmail communication using an intuitive swipe interface.

This project uses a **cross-platform architecture** using React (Vite), Capacitor, and Electron. This stack allows the application to run natively on Desktop (Windows/macOS/Linux), with the ability to migrate to and Mobile (iOS/Android) from a single codebase. 

**Current Architecture Stack:**
- **Frontend:** React (built with Vite)
- **Desktop Wrapper:** Electron
- **Mobile Wrapper:** Capacitor
- **Authentication:** App Password for login with Google, Yahoo, Icloud. For Outlook/Microsoft accounts, Microsoft OAuth with PCKE is used instead.

**Want to use MailBroom on a Mac?** See [INSTALL-MAC.md](INSTALL-MAC.md).

---

## Usage
MailBroom has compatbility with any mail inbox with SMTP and IMAP support, with read-to-go integration for major email providers (Google, Yahoo, Apple Icloud, and Microsoft).


**Using Google, Yahoo or Apple Icloud**
 
Each of these services require an **App Password** to login. Steps to obtain an app password are provided in app and require following your provider's instruction. Typically 2FA is required for the account. Info for these providers can be found below:
    [Google](https://myaccount.google.com/apppasswords)
    [Yahoo/AOL](https://login.yahoo.com/account/security)
    [Apple/Icloud](https://appleid.apple.com/account/manage)

**Using Microsoft Outlook/MSN**

Microsoft does not allow the use of App Passwords for email. Instead, an Microsoft OAuth is required which uses a PCKE token. Simply click the login with microsoft button and follow the directions from the external browser.

**Using a 3rd Party Mailbox**

Within the login screen, open the advanced dropdown to specify the ip and port for the IMAP and SMTP servers. From here, simply input the server's expected username and password.

## Features
Mailbroom has a suite of features that include:
- Swipe left or right to unsubscribe or keep a sender
- View all senders that you've kept or unsubscribed from
- Manually unsubscribe from senders with non-automated unsubscribes
- Trash all found messages from a unsubscribed sender
- UI Themes & Customizations
- Customize email depth searched

---

## Build Requirements

To build and run this cross-platform application, you must have the following installed on your system:
- **Node.js** (v20 or higher recommended)
- **npm** (comes bundled with Node.js)
- *(Optional)* Xcode (for iOS builds) or Android Studio (for Android builds)

---

## Installation & Build Instructions

Because this is a React and cross-platform application, you must install the JavaScript dependencies and compile the frontend assets before running.

**1. Clone the repository and install dependencies:**
```bash 
git clone https://github.com/cis3296-f26/MailBroom.git 
cd MailBroom/mailbroom-app

# Install standard React and Capacitor dependencies
npm install 

# Install specific Electron desktop dependencies
cd electron
npm install
cd ..
```

**2. Build the React Frontend and Sync to Platforms:**
Anytime you manually modify the React UI (`src/App.jsx`) outside of a live-reload environment, you must rebuild the web assets and synchronize them to the native platforms (Electron, iOS, Android).

```bash
# Compile the React code into the /dist folder
npm run build

# Copy the compiled code into the Electron and Mobile native folders
npx cap sync
```

---

## Unsubscribe Behavior
Note: When MailBroom successfully unsubscribes from a sender, your email provider may not immediately display an updated unsubscribe status. However, you should no longer receive future mailing list emails from that sender. The effectiveness of the unsubscribe request may depend on how the sender processes it.

---
## How to Run

**To run the Desktop Application (Electron):**
For simplicity, a custom script is provided that automatically builds the React frontend, copies the required assets to the desktop platform, and launches the Electron application. Ensure you are in the `mailbroom-app` root directory and run:

```bash
npm run desktop
```

*(Alternatively, you can manually trigger the Capacitor commands for the desktop platform:)*
```bash
npm run build
npx cap copy @capacitor-community/electron
npx cap open @capacitor-community/electron
```

On the first run, clicking **Login with Google** will open a secure OAuth window. Google will display a warning because the app is in testing mode—choose "Advanced" and "Continue". The application handles the OAuth redirect locally and securely stores the session token.

**To run the Mobile Application (iOS/Android):**

*NOTICE: No development has been completed for a mobile backend, expect most functionality to not work.

If you have Xcode or Android Studio installed and configured, you can launch the native mobile wrappers using Capacitor's run commands:
```bash
npx cap run ios
npx cap run android
```

**To run for Web Development (React only):**
If you are strictly designing the UI and want live-reloading in your browser without the Electron or Mobile wrappers:
```bash
npm run dev
```
