import {getOption, REG_OPTIONS} from "qusi/libs/elements/registrator/registrator";
import {AppRoot} from "../modules/elements/appRoot";
import {Rating} from "../modules/elements/rating/rating";
import {APP_TAG_NAME} from "qusi/libs/elements/rootElements/managers/APP_TAG_NAME";
import {START_ROUTES_REGISTRATION} from "./routes";
import {START_SUB_ROUTES_REGISTRATION} from "./subRoutes";

export const MODULES: REG_OPTIONS = [
    getOption(AppRoot, APP_TAG_NAME, "APP_EXAMPLE_____ROOT"),
    getOption(Rating, "app-rating", "APP_EXAMPLE_____MARKER_RATING"),
];

START_ROUTES_REGISTRATION();
START_SUB_ROUTES_REGISTRATION();
