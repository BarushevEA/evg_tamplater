import {APP_INFO} from "./settings/info";
import {APP_LOCALE} from "qusi/libs/elements/AppLocalization/LocationManager";
import {LOCATION} from "qusi/libs/elements/AppLocalization/location";
import {MODULES} from "./settings/modules";
import {RENDER_MANAGER} from "qusi/libs/elements/rootElements/managers/RenderManager";

APP_INFO.init();
APP_LOCALE.setLocation(LOCATION.EN);
RENDER_MANAGER.register(MODULES);
RENDER_MANAGER.run();
