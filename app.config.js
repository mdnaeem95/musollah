import applePrivacyManifest from './utils/apple-privacy-manifest.json'

export default {
  "expo": {
    "name": "rihlah",
    "slug": "rihlah",
    "scheme": "rihlah",
    "version": "3.8.1",
    "orientation": "portrait",
    "icon": "./assets/rihlahAppIcon.png",
    "userInterfaceStyle": "light",
    "splash": {
      "image": "./assets/splash.png",
      "resizeMode": "contain",
      "backgroundColor": "#010409"
    },
    "ios": {
      "appleTeamId": "RF3P52KUZA",
      "supportsTablet": false,
      "infoPlist": {
        // Keep the pre-iOS-26 (non Liquid Glass) appearance. iOS 26 otherwise
        // wraps every nav-bar button in a circular glass background; the app uses
        // its own custom glassmorphism, so we opt out of the system redesign.
        "UIDesignRequiresCompatibility": true,
        "NSPhotoLibraryAddUsageDescription": "This app needs access to your photo library to save images.",
        "UIBackgroundModes": ["location", "fetch", "remote-notification", "audio"],
        "LSApplicationQueriesSchemes": ["file", "tel"],
        "ITSAppUsesNonExemptEncryption": false,
        "NSSupportsLiveActivities": true,
        "NSLocationWhenInUseUsageDescription": "We use your location to show you locations of interest nearby (mosques, musollah, food).",
        "NSLocationAlwaysUsageDescription": "We use your location to show you locations of interest nearby (mosques, musollah, food)."
      },
      "googleServicesFile": "./GoogleService-Info.plist",
      "buildNumber": "4",
      "bundleIdentifier": "com.naeemsani95.rihlah",
      "runtimeVersion": "1.0.0",
      "privacyManifests": applePrivacyManifest,
      "entitlements": {
        "com.apple.security.application-groups": ["group.com.rihlah.prayerTimesWidget"]
      }
    },
    "android": {
      "adaptiveIcon": {
        // Drawn for Android's round mask, which hides the outer third of the image.
        "foregroundImage": "./assets/rihlahAdaptiveIcon.png",
        "backgroundColor": "#314441"
      },
      "permissions": [
        "android.permission.ACCESS_COARSE_LOCATION",
        "android.permission.ACCESS_FINE_LOCATION",
        // Lets prayer alerts go off on the minute. Without it, Android may delay them.
        "android.permission.SCHEDULE_EXACT_ALARM"
      ],
      // Added by libraries but never used. Photos go through Android's photo
      // picker, which needs no permission, and Google Play restricts READ_MEDIA_*.
      "blockedPermissions": [
        "android.permission.RECORD_AUDIO",
        "android.permission.SYSTEM_ALERT_WINDOW",
        "android.permission.READ_MEDIA_AUDIO",
        "android.permission.READ_MEDIA_IMAGES",
        "android.permission.READ_MEDIA_VIDEO",
        "android.permission.READ_MEDIA_VISUAL_USER_SELECTED"
      ],
      "config": {
        "googleMaps": {
          "apiKey": "AIzaSyDTIIDN0wON_VgheCfUN5LGECUL8UaGrS0"
        }
      },
      "googleServicesFile": "./google-services.json",
      "package": "com.naeemsani.rihlah",
      // One runtime per app version, so an old over-the-air update can never
      // load into a newer build.
      "runtimeVersion": { "policy": "appVersion" }
    },
    "web": {
      "favicon": "./assets/favicon.png"
    },
    "plugins": [
      "./plugins/withFmtConstevalFix",
      [
        "expo-image-picker",
        {
          "photosPermission": "Rihlah lets you add photos of prayer spaces and bidets to help the community.",
          "cameraPermission": "Rihlah lets you take photos of prayer spaces and bidets to help the community."
        }
      ],
      [
        "expo-notifications",
        {
          // Bundles the adhan clips as notification sounds (iOS app bundle +
          // Android res/raw). Referenced by filename in the scheduler. Clips are
          // <30s (iOS notification-sound limit) IMA4 CAF.
          "sounds": [
            "./assets/adhans/adhan_ahmad.wav",
            "./assets/adhans/adhan_mishary.wav"
          ]
        }
      ],
      [
        "expo-build-properties",
        {
          "ios": {
            "useFrameworks": "static",
            "deploymentTarget": "15.6",
            "buildReactNativeFromSource": true,
            "forceStaticLinking": ["RNFBApp"]
          }
        }
      ],
      [
        "react-native-google-mobile-ads",
        {
          "androidAppId": "ca-app-pub-3113906121142395~8011626070",
          "iosAppId": "ca-app-pub-3113906121142395~4456095266",
          "userTrackingUsageDescription": "This identifier will be used to deliver personalized ads to you.",
          "skAdNetworkItems": [
            "cstr6suwn9.skadnetwork",
            "4fzdc2evr5.skadnetwork",
            "2fnua5tdw4.skadnetwork",
            "ydx93a7ass.skadnetwork",
            "p78axxw29g.skadnetwork",
            "v72qych5uu.skadnetwork",
            "ludvb6z3bs.skadnetwork",
            "cp8zw746q7.skadnetwork",
            "3sh42y64q3.skadnetwork",
            "c6k4g5qg8m.skadnetwork",
            "s39g8k73mm.skadnetwork",
            "3qy4746246.skadnetwork",
            "hs6bdukanm.skadnetwork",
            "mlmmfzh3r3.skadnetwork",
            "v4nxqhlyqp.skadnetwork",
            "wzmmz9fp6w.skadnetwork",
            "su67r6k2v3.skadnetwork",
            "yclnxrl5pm.skadnetwork",
            "7ug5zh24hu.skadnetwork",
            "gta9lk7p23.skadnetwork",
            "vutu7akeur.skadnetwork",
            "y5ghdn5j9k.skadnetwork",
            "v9wttpbfk9.skadnetwork",
            "n38lu8286q.skadnetwork",
            "47vhws6wlr.skadnetwork",
            "kbd757ywx3.skadnetwork",
            "9t245vhmpl.skadnetwork",
            "a2p9lx4jpn.skadnetwork",
            "22mmun2rn5.skadnetwork",
            "4468km3ulz.skadnetwork",
            "2u9pt9hc89.skadnetwork",
            "8s468mfl3y.skadnetwork",
            "ppxm28t8ap.skadnetwork",
            "uw77j35x4d.skadnetwork",
            "pwa73g5rt2.skadnetwork",
            "578prtvx9j.skadnetwork",
            "4dzt52r2t5.skadnetwork",
            "tl55sbb4fm.skadnetwork",
            "e5fvkxwrpn.skadnetwork",
            "8c4e2ghe7u.skadnetwork",
            "3rd42ekr43.skadnetwork",
            "3qcr597p9d.skadnetwork"
          ]
        }
      ],
      [
        "expo-tracking-transparency",
        "expo-localization"
      ],
      "@react-native-firebase/auth",
      "@react-native-firebase/app",
      "@react-native-firebase/crashlytics",
      [
        "@bacons/apple-targets"
      ],
      "expo-router",
      "expo-font",
      "expo-audio",
      [
        "expo-location",
        {
          "locationAlwaysAndWhenInUsePermission": "Allow Rihlah to use your location."
        }
      ],
      "expo-asset",
    ],
    "extra": {
      "router": {
        "origin": false
      },
      "eas": {
        "projectId": "deec8169-b934-4eff-8714-421a695e3d9b"
      },
    },
    "owner": "naeemsani95",
    "updates": {
      "url": "https://u.expo.dev/deec8169-b934-4eff-8714-421a695e3d9b"
    }
  }
}
