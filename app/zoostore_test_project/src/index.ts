import {APP_INFO} from "./settings/info";
import {APP_LOCALE} from "qusi/libs/elements/AppLocalization/LocationManager";
import {LOCATION} from "qusi/libs/elements/AppLocalization/location";
import {MODULES} from "./settings/modules";
import {RENDER_MANAGER} from "qusi/libs/elements/rootElements/managers/RenderManager";
import {ROUTE} from "qusi/libs/elements/rootElements/appRoute";
import {THEME_SERVICE} from "./modules/services/themeService";

// Test hook for e2e navigation: the bundle is a self-contained IIFE and the app
// uses BROWSER_ROUTING.HIDDEN (no History API), so ROUTE_COMMAND$ cannot be
// driven from outside without this hook. Used by e2e/zoostore_test_project.test.ts.
(window as any).QSI_ROUTE = ROUTE;

APP_INFO.init();
APP_LOCALE.setLocation(LOCATION.EN);
THEME_SERVICE.applyStoredTheme();
RENDER_MANAGER.register(MODULES);
RENDER_MANAGER.run();
