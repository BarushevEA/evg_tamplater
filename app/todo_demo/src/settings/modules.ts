import {getOption, REG_OPTIONS} from "../../../../libs/elements/registrator/registrator";
import {AppRoot} from "../modules/elements/appRoot";
import {APP_TAG_NAME} from "../../../../libs/elements/rootElements/managers/APP_TAG_NAME";
import {START_ROUTES_REGISTRATION} from "./routes";
import {START_SUB_ROUTES_REGISTRATION} from "./subRoutes";
import {Header} from "../modules/elements/header/header";
import {Tasks_page} from "../modules/elements/tasks_page/tasks_page";
import {Task_item} from "../modules/elements/task_item/task_item";
import {About_page} from "../modules/elements/about_page/about_page";

export const MODULES: REG_OPTIONS = [
    getOption(AppRoot, APP_TAG_NAME, "APP_EXAMPLE_____ROOT"),
    getOption(Header, "app-header", "APP_EXAMPLE_____MARKER_HEADER"),
    getOption(Tasks_page, "app-tasks_page", "APP_EXAMPLE_____MARKER_TASKS_PAGE"),
    getOption(Task_item, "app-task_item", "APP_EXAMPLE_____MARKER_TASK_ITEM"),
    getOption(About_page, "app-about_page", "APP_EXAMPLE_____MARKER_ABOUT_PAGE"),
];

START_ROUTES_REGISTRATION();
START_SUB_ROUTES_REGISTRATION();