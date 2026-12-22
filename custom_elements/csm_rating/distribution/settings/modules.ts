import {getOption, REG_OPTIONS} from "qusi/libs/elements/registrator/registrator";
import {AppRoot} from "../modules/elements/appRoot";
import {Rating} from "../modules/elements/rating/rating";
import {START_SUB_ROUTES_REGISTRATION} from "./subRoutes";

export const CSM_CSM_RATING: REG_OPTIONS = [
    getOption(AppRoot, "csm-csm-rating", "<style>txt-val{display: contents !important;}qsi-bind{display: contents !important;}qsi-subroute{display: contents !important;}csmcsmrating{display: contents !important;}csmcsmrating-rating{display: contents !important;}.app {padding: 0;margin: 0;box-sizing: border-box;overflow: auto;display: flex;flex-flow: row nowrap;align-items: center;user-select: none;}.app .star {font-size: 20px;}.app .star_filled {color: #ffd700;}.app .star_empty {color: #e0e0e0;}</style> <csmcsmrating-rating></csmcsmrating-rating>", false, true),
    getOption(Rating, "csmcsmrating-rating", "<div qsi-for='stars' class='star <qsi-bind>getStarClass(star)</qsi-bind>'>★</div>", true, false),
];

START_SUB_ROUTES_REGISTRATION();
