import baseConfig from '../common/config.mjs';

export default {
	...baseConfig,
	android: {
		icons: [
			{ src: 'www/images/icons/fod/icon.png' }
		],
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
			{ height: '20', width: '20', src: 'www/images/icons/ios_fod/icon-20@1x.png' },
			{ height: '40', width: '40', src: 'www/images/icons/ios_fod/icon-20@2x.png' },
			{ height: '60', width: '60', src: 'www/images/icons/ios_fod/icon-20@3x.png' },

			{ height: '29', width: '29', src: 'www/images/icons/ios_fod/icon-29@1x.png' },
			{ height: '58', width: '58', src: 'www/images/icons/ios_fod/icon-29@2x.png' },
			{ height: '87', width: '87', src: 'www/images/icons/ios_fod/icon-29@3x.png' },

			{ height: '40', width: '40', src: 'www/images/icons/ios_fod/icon-40@1x.png' },
			{ height: '80', width: '80', src: 'www/images/icons/ios_fod/icon-40@2x.png' },
			{ height: '120', width: '120', src: 'www/images/icons/ios_fod/icon-40@3x.png' },

			{ height: '57', width: '57', src: 'www/images/icons/ios_fod/icon-57@1x.png' },
			{ height: '114', width: '114', src: 'www/images/icons/ios_fod/icon-57@2x.png' },

			{ height: '60', width: '60', src: 'www/images/icons/ios_fod/icon-60@1x.png' },
			{ height: '120', width: '120', src: 'www/images/icons/ios_fod/icon-60@2x.png' },
			{ height: '180', width: '180', src: 'www/images/icons/ios_fod/icon-60@3x.png' },

			{ height: '50', width: '50', src: 'www/images/icons/ios_fod/icon-50@1x.png' },
			{ height: '100', width: '100', src: 'www/images/icons/ios_fod/icon-50@2x.png' },

			{ height: '72', width: '72', src: 'www/images/icons/ios_fod/icon-72@1x.png' },
			{ height: '144', width: '144', src: 'www/images/icons/ios_fod/icon-72@2x.png' },

			{ height: '76', width: '76', src: 'www/images/icons/ios_fod/icon-76@1x.png' },
			{ height: '152', width: '152', src: 'www/images/icons/ios_fod/icon-76@2x.png' },
			{ height: '228', width: '228', src: 'www/images/icons/ios_fod/icon-76@3x.png' },

			{ height: '167', width: '167', src: 'www/images/icons/ios_fod/icon-83.5@2x.png' },

			{ height: '1024', width: '1024', src: 'www/images/icons/ios_fod/icon-1024@1x.png' }
		],
		splash: [
			{ src: 'www/images/splashscreen/ios/default@2x.png' }
		],
	},
	name: `FOD - ${baseConfig.name}`,
	id: 'no.dfo.sapapp.dist.fod',
	servers: [...baseConfig.servers, 'https://selvbetjening-dev.dfo.no/*', 'https://dfoapp-test.dfo.no/*']
};
