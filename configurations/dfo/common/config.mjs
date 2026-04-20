export default {
	android: {
		splash: [
			{ src: 'www/images/splashscreen/android/hdpi_landscape.png', density: 'land-hdpi' },
			{ src: 'www/images/splashscreen/android/ldpi_landscape.png', density: 'land-ldpi' },
			{ src: 'www/images/splashscreen/android/mdpi_landscape.png', density: 'land-mdpi' },
			{ src: 'www/images/splashscreen/android/xhdpi_landscape.png', density: 'land-xhdpi' },
			{ src: 'www/images/splashscreen/android/xxhdpi_landscape.png', density: 'land-xxhdpi' },

			{ src: 'www/images/splashscreen/android/hdpi.png', density: 'port-hdpi' },
			{ src: 'www/images/splashscreen/android/ldpi.png', density: 'port-ldpi' },
			{ src: 'www/images/splashscreen/android/mdpi.png', density: 'port-mdpi' },
			{ src: 'www/images/splashscreen/android/xhdpi.png', density: 'port-xhdpi' },
			{ src: 'www/images/splashscreen/android/xxhdpi.png', density: 'port-xxhdpi' }
		]
	},
	ios: {
		icons: [
			{ src: 'www/images/icons/fop/icon.png' }
		],
	},
	servers: [
		'https://*.dfo.no', 'https://dfo.boost.ai/*', 'https://*.tiles.mapbox.com', 'https://api.mapbox.com/*',
		'https://events.mapbox.com', 'https://staging-dfo.boost.ai/', 'https://*.boost.ai/*',
		'https://sapui5.hana.ondemand.com/resources/sap/*'
	],
	name: 'DFØ',
	description: 'DFØ app',
	allowFileAccessFromFileUrls: true,
};
