# Neptune Client
This repository contains an updated version of the old neptune client for Equinor (to be generalized). The purpose of this update is to remove the PhoneGap dependency and make the application run on Cordova directly.
The client will also have to be generalized for logging in as each potential client will use different login methods (e.g. ID-porten or Azure AD)

## Developing
The content of the `src` folder will be compiled using [gulp](https://gulpjs.com/) and [browserify](http://browserify.org/). This allows us to write modules that will be bundled into a single file that will be loaded in the `index.html` file.
To compile the folder, either run `npm run compile` to compile once, or `npm run compile:watch` to start a process that will look for file changes and compile each time. The gulp script is located in the `gulpfile.js` file. Here, there are two jobs defined, one that performs the bundling, and one that watches all TypeScript files for changes and executes the bundling task when a file is saved. To allow the developer to quickily refresh a browser to see the changes, the bundling script also executes the shell command `cordova prepare browser`, which will copy all files in the `www` folder into the respective folder in the `platforms` folder.
To build the application for a platform, run one of the commands `npm run deploy:ios` or `npm run deploy:android`. These commands will build the application and deploy to either a connected device or an available emulator using the configuration for the Bouvet SAP system DE8. Note that to build to iOS, you will need to run the command on a MacOS machine with XCode installed. To build for android, the machine will need to have Android Studio installed.

### Client specific configurations
In the `configurations` folder, you will find multiple configurations for each client and their respective systems. In order for the building and running scripts to work, you will need to specify what client and system to use. This is done by adding the `client` and `system` arguments to the `npm run deploy:{android|ios}` command, e.g. `$ system=de8 npm run deploy:ios`. These parameters will be passed on to the respective `predeploy:{android|ios}` scripts, which in return executes `npm run build`. The `build` script will execute the script located in `scripts/builder.js`, which will generate an XML file based on the given parameters, copy the correct `z_cats_config.js` file and compile the `src` folder if needed.

## NOTE
The application currently contains a lot of legacy code that is not written in TypeScript. This code will need to be changed at a later point when the core transition to Azure AD and Cordova is completed.

## Android

### Preparing config files
Due to the windows cli not understanding the commands and input parameters as well as the cli on mac, we have had to do some adjustments.

To prepare config files for Android:
`node scripts/builder.js --system=fod --ver=x.x`

Check current version to decide which version to use.

### Deploying to emulator
After opening an emulator from Android Studios run the folloing command to install the app to the device:
´npm run deploy:android´

### Building unsigned APK for release
´cordova build --release android´.
If you building to release to app store, ensure that the version code given in config.xml is higher than the previous one.

### APK-files
APK-files are found here: 'platforms/app/build/outputs/apk'.
