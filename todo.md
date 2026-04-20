- Change Vite to library mode and make ui5 app import the library in a nice way
	1. Set Vite outDir to www/lib
	2. Create sap AMD plugin to add sap.ui.define & sap.ui.require to the bundle chunks
	3. Change tsconfig to point @src/index to src/index and export everything the ui5 app needs from there
- Cleanup configs in config folder, look for things that could be moved into models
- Error dialogs
	- Login errors
	- Global errors from Neptune apps
- Refactor and readd the global error handling used in Neptune apps
- Readd setBusy and busyIndicators in good spots
- Test enrolling new biometric to check that we handle it well
- Unit tests
	- Fix vitest
	- Add tests
- E2E tests
	- Check Appium branch
	- Make it typescript?
	- Add tests
- Upload ui5 app to SAP and implement loading ui5 app in appshell
	- Start with Z_DFO_START, help, settings
- Add mutation observer to Neptune controller to only show the neptune view when the neptune app has loaded
- Make Vite only copy the icons/splashscreens for the platform being built
	- Also check if we need all the different sizes of icons
- Replace jss.js with css variable
- Add info dialog for "blue" message for Msg2User
- Fix splashscreen
- Fix back button