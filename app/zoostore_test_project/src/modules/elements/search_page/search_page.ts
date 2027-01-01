import {OnCreate, OnInit, RootBehavior} from "qusi/libs/env/types";
import {IProduct} from "../../env/types";
import {CATALOG_SERVICE, searchQuery$} from "../../services/catalogService";
import {LOCALIZATION_SERVICE} from "../../services/localizationService";
import {catalogTxt} from "../../env/Languages";

export class Search_page implements OnInit, OnCreate {
    name: string;
    searchResults: IProduct[] = [];
    queryText = "";
    hasQuery = false;
    isEmpty = true;

    // Localized text
    txtSearchTitle: string = "";
    txtSearchFor: string = "";
    txtNoResults: string = "";

    constructor(readonly root: RootBehavior) {
        this.name = root.tagName;
    }

    onCreate(): void {
        this.root.collect(
            searchQuery$.subscribe(() => {
                this.applyQuery();
            })
        );
        this.root.collect(
            LOCALIZATION_SERVICE.onLocaleChange(() => {
                this.refreshTexts();
                this.applyQuery();
            })
        );
    }

    onInit(): void {
        this.refreshTexts();
        this.applyQuery();
    }

    refreshTexts(): void {
        this.txtSearchTitle = LOCALIZATION_SERVICE.getText(catalogTxt.searchTitle);
        this.txtSearchFor = LOCALIZATION_SERVICE.getText(catalogTxt.searchFor);
        this.txtNoResults = LOCALIZATION_SERVICE.getText(catalogTxt.noResults);
    }

    private applyQuery(): void {
        this.queryText = CATALOG_SERVICE.getSearchQuery();
        this.searchResults = this.queryText ? CATALOG_SERVICE.searchAllProducts(this.queryText) : [];
        this.hasQuery = this.queryText.trim().length > 0;
        this.isEmpty = this.searchResults.length === 0;
        this.root.detectChanges();
    }
}