import {Observable} from "evg_observable";
import {ButtonOptions} from "../env/types";
import {TYPE} from "../../settings/subRoutesEnums";
import {DEFAULT_BUTTON_OPTIONS} from "../env/variables";

export const buttonService$: Observable<ButtonOptions<TYPE>> = new Observable<ButtonOptions<TYPE>>(DEFAULT_BUTTON_OPTIONS);