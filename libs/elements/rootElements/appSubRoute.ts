import {Collector, Observable, quickDeleteFromArray} from "evg_observable";
import {OnDestroy, OnInit, RootBehavior} from "../../env/types";
import {QSI_APP_COMPONENT} from "../registrator/registrator";
import {log} from "../../utils/utils";
import {BROWSER_PATH} from "../routing/BrowserPath";
import {AppWindow} from "../../env/browserVariables";
import {BROWSER_ROUTING, getBrowserRoutingMode} from "./appRoute";

export type SubRouteCommand = {
    name: string;
    page: string;
} | null;

export type SubRoutePageOption = {
    name: string;
    page: any;
}

export type SubRouteOption = {
    name: string;
    defaultPage: string;
    pages: SubRoutePageOption[];
}

export type ISubRoute = {
    setPage(pageName: string): void;
}

export type SubRouteRegistered = {
    name: string;
    defaultPage: string;
    pages: { [pageName: string]: QSI_APP_COMPONENT };
    subRoute: ISubRoute | null;
};

export type IAddSubRoutePage = {
    addPage(name: string, page: any): IAddSubRoutePage;
};

export const SUB_ROUTE_COMMAND$ = new Observable<SubRouteCommand>(null);
const subRoutesRegistry: { [subRouteName: string]: SubRouteRegistered } = {};

export class APP_SUB_ROUTE implements SubRouteOption, IAddSubRoutePage {
    name: string;
    defaultPage: string;
    pages: SubRoutePageOption[] = [];

    constructor(name: string, defaultPage: string) {
        this.name = name;
        this.defaultPage = defaultPage;
    }

    addPage(name: string, page: any): IAddSubRoutePage {
        this.pages.push({name, page});
        return this;
    }

    getOptions(): SubRouteOption {
        return {
            name: this.name,
            defaultPage: this.defaultPage,
            pages: this.pages
        };
    }
}

export function REGISTER_SUB_ROUTES(...options: SubRouteOption[]): void {
    for (let i = 0; i < options.length; i++) {
        const option = options[i];

        const pages: { [pageName: string]: any } = {};

        for (let j = 0; j < option.pages.length; j++) {
            const pageOption = option.pages[j];
            pages[pageOption.name] = pageOption.page as QSI_APP_COMPONENT;
        }

        subRoutesRegistry[option.name] = {
            name: option.name,
            defaultPage: option.defaultPage,
            pages: pages,
            subRoute: null
        };
    }
}

export class QSI_APP_ROOT_SubRoute implements OnInit, OnDestroy, ISubRoute {
    name: string;
    registered: SubRouteRegistered;
    isDestroyed: boolean = true;
    static names: string[] = [];
    private currentPageName: string | null = null;
    private readonly collector = new Collector();
    // Предохранитель от двойного рендера: BROWSER_PATH.set()/setWithoutHistory()
    // синхронно дёргают popState(), который эхом возвращается в setHistory().
    // Пока мы сами синхронизируем history, этот эхо-вызов подавляется.
    private isSyncingHistory = false;

    constructor(private readonly root: RootBehavior) {
        this.name = root.getAttribute('name') || '';
        this.registered = subRoutesRegistry[this.name];
        if (!this.registered) {
            throw new Error(`Subroute with the name "${this.name}" not found`);
        }

        this.registered.subRoute = this;
    }

    onInit(): void {
        this.isDestroyed = false;
        this.collector.collect(
            SUB_ROUTE_COMMAND$.pipe()
                .and(command => !!command && command.name === this.name)
                .subscribe(command => this.setPage(command!.page)),
            // BROWSER_PATH is a never-destroyed singleton — subscribe() always returns a live subscription
            BROWSER_PATH.subscribe((historyPath: string) => this.setHistory(historyPath))!
        );

        // Стартовая страница: если в pathname есть звено этого сабрута — берём страницу из URL,
        // иначе дефолтная.
        const startPage = this.extractPageFromPath(AppWindow.location.pathname) ?? this.registered.defaultPage;
        this.setPage(startPage);

        if (!QSI_APP_ROOT_SubRoute.names.includes(this.name)) {
            QSI_APP_ROOT_SubRoute.names.push(this.name);
        } else {
            log(`WARNING: Subroute with the name "${this.name}" already exists. Valid behavior is not guaranteed.`);
        }
    }

    onDestroy(): void {
        this.isDestroyed = true;
        this.currentPageName = null;
        this.collector.unsubscribeAll();
        // Чистим регистрацию и имя только если они принадлежат этому инстансу:
        // если запись уже занята другим живым инстансом с тем же именем — не трогаем.
        if (this.registered.subRoute === this) {
            this.registered.subRoute = null;
            quickDeleteFromArray(QSI_APP_ROOT_SubRoute.names, this.name);
        }
    }

    setPage(pageName: string): void {
        if (this.isDestroyed) return;

        // Дедупликация: не перерендериваем страницу, которая уже отображается.
        if (pageName === this.currentPageName) return;

        const page = this.registered.pages[pageName];
        if (!page) {
            throw new Error(`Page with name "${pageName}" not found in subroute "${this.name}"`);
        }
        // Явно уничтожаем предыдущую страницу до замены innerHTML:
        // не полагаемся только на disconnectedCallback. Предохранитель
        // destroyElement() не даст логике выполниться дважды при удалении.
        const previousPage = this.root.firstElementChild as RootBehavior | null;
        if (previousPage && typeof previousPage.destroyElement === "function") {
            previousPage.destroyElement();
        }

        const tagName = page.qsi_app_tag_name;
        this.root.innerHTML = `<${tagName}></${tagName}>`;
        this.currentPageName = pageName;

        this.syncPageHistory(pageName);
    }

    // Синхронизация URL с текущей страницей сабрута в зависимости от режима роутинга.
    private syncPageHistory(pageName: string): void {
        const newPath = this.buildPagePath(pageName);
        // URL уже актуален (например, стартовая страница взята из pathname) —
        // не плодим дубликаты записей в истории.
        if (newPath === AppWindow.location.pathname) return;

        switch (getBrowserRoutingMode()) {
            case BROWSER_ROUTING.HIDDEN:
                break;
            case BROWSER_ROUTING.SHOW:
                this.syncHistory(() => BROWSER_PATH.set(newPath));
                break;
            case BROWSER_ROUTING.SHOW_WITHOUT_HISTORY:
                this.syncHistory(() => BROWSER_PATH.setWithoutHistory(newPath));
                break;
        }
    }

    private syncHistory(apply: () => void): void {
        this.isSyncingHistory = true;
        try {
            apply();
        } finally {
            this.isSyncingHistory = false;
        }
    }

    // Эхо popstate: достаём из pathname страницу этого сабрута и переключаемся на неё.
    private setHistory(historyPath: string): void {
        if (this.isSyncingHistory) return;
        const pageName = this.extractPageFromPath(historyPath);
        if (!pageName) return;
        this.setPage(pageName);
    }

    // Страница сабрута — сегмент, следующий за сегментом с именем этого сабрута.
    // Возвращает null, если звена сабрута в пути нет или страница неизвестна.
    private extractPageFromPath(path: string): string | null {
        const segments = path.split('/').filter(segment => segment.length > 0);
        const index = segments.indexOf(this.name);
        if (index === -1) return null;
        const pageName = segments[index + 1];
        if (!pageName || !(pageName in this.registered.pages)) return null;
        return pageName;
    }

    // Полный путь-цепочка: /<...>/<имя сабрута>/<страница>. Всё, что идёт после
    // звена этого сабрута (вложенные сабруты), отбрасывается. Если имени сабрута
    // в пути ещё нет — звено дописывается в конец.
    private buildPagePath(pageName: string): string {
        const segments = AppWindow.location.pathname.split('/').filter(segment => segment.length > 0);
        const index = segments.indexOf(this.name);
        if (index === -1) {
            return '/' + [...segments, this.name, pageName].join('/');
        }
        return '/' + [...segments.slice(0, index + 1), pageName].join('/');
    }
}

export function SUB_ROUTE(subRouteName: string): { SHOW_PAGE: (pageName: string) => void } {
    return {
        SHOW_PAGE: (pageName: string) => SUB_ROUTE_COMMAND$.next({name: subRouteName, page: pageName})
    };
}

// subRoute('SubRoute1').showPage('Main');
