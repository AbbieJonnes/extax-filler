# Etaxfiler PAYE Return Helper

A full-stack mobile application and backend API for calculating, saving, and submitting monthly PAYE returns.

## Tech Stack

- **Mobile App:** React Native (Expo) + TypeScript
- **Backend API:** Node.js + Express
- **Database:** SQLite (via `better-sqlite3`)
- **Math Engine:** `decimal.js` (ensures exact decimal precision and avoids floating-point errors)

## How to Install and Run

You will need two terminal windows open simultaneously to run the backend and mobile application.

### Terminal 1: Start the Backend API

1. Navigate to the backend folder:

   ```bash
   cd backend
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the development server:

   ```bash
   npm run dev
   ```

The server will start at `http://localhost:3000` and automatically create the `etax.db` SQLite database.

### Terminal 2: Start the Mobile App

1. Navigate to the mobile folder:

   ```bash
   cd mobile
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the Expo development server:

   ```bash
   npx expo start
   ```

4. **View the application:**

   - **Physical Phone:** Install Expo Go on your Android phone. Ensure your phone and computer are connected to the same Wi-Fi network and scan the QR code displayed in the terminal. Update the `API_URL` in `mobile/src/api.ts` to your computer's local IP address.

   - **Android Emulator:** Press `a` in the terminal to launch the Android Emulator. Update the `API_URL` in `mobile/src/api.ts` to `http://10.0.2.2:3000`.

   - **Web Browser:** Press `w` in the terminal to open the application in your browser.

## How to Run the Tests

Unit tests are included to verify the core tax calculation logic, including edge cases and tax band boundaries.

1. Navigate to the backend folder:

   ```bash
   cd backend
   ```

2. Run the test script:

   ```bash
   node testMath.js
   ```

You should see an output confirming that all test cases (KES 20,000, KES 30,000, KES 85,000, and KES 1,000,000) pass to the exact cent.

## Assumptions Made

1. **Rounding:** Implemented `decimal.js` with `ROUND_HALF_UP` to follow the requirement of using decimal arithmetic instead of floating-point calculations. PAYE and each deduction are rounded to two decimal places using half-up rounding.

2. **Status Locking:** Once a return is marked as `Submitted`, the API blocks all subsequent `PUT` and `DELETE` requests, returning a `403 Forbidden` response.

3. **Database:** SQLite was selected for ease of setup and minimal configuration. No complex database migration steps are required.

4. **Tax Rules:** Tax bands, NSSF caps, and SHIF rates are isolated in `backend/taxCalculator.js`, making them easy to update without rewriting the calculation logic.

## What I Would Do With More Time

1. **Authentication:** Implement a login system so users can only access their own returns.

2. **PDF Export:** Add functionality to generate, download, and share PAYE summaries as PDF documents.

3. **Offline Sync:** Implement a local queue using AsyncStorage so drafts can be saved offline and synchronized with the server when internet connectivity is restored.

4. **Better UI Feedback:** Replace standard `window.alert` and `Alert.alert` messages with a custom Toast notification component for a smoother user experience.

## How I Worked (AI Use Note)

As required by the assessment instructions, I used AI (ChatGPT) as a coding assistant.

- **What I used it for:** I used AI to help scaffold the initial Express server boilerplate, resolve TypeScript errors related to Expo Router, and format the styling using React Native `StyleSheet` to match a Red/Black/Gold theme.

- **What I wrote and understand:** I implemented and verified the core logic, handled database integration, and tested API endpoints using Postman to ensure that validation, status locking, and error handling worked correctly. I understand the code submitted and am prepared to explain the implementation and technical decisions during the interview.

## Contact Information

- **GitHub:** [Abbie Jonnes](https://github.com/AbbieJonnes)
- **Email:** abigaelmwangi534@gmail.com

## Screenshots

Below are screenshots demonstrating the application's interface and functionality.

### Taxpayer Details Form

![Taxpayer Details Form]![./screenshots/Screenshot%20(17).png](<screenshots/Screenshot (178) copy.png>)

### Monthly Gross Salary

![Monthly Gross Salary](![./screenshots/Screenshot%20(17).png](<screenshots/Screenshot (179).png>))

### PAYE Breakdown Summary

![PAYE Breakdown Summary](![./screenshots/Screenshot%20(18).png](<screenshots/Screenshot (180).png>))

### Returns List

[Returns List](![./screenshots/Screenshot%20(18).png](<screenshots/Screenshot (181).png>))