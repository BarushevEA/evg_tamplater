import {OnCreate, OnDestroy, OnInit, RootBehavior} from "qusi/libs/env/types";
import {ROUTE} from "qusi/libs/elements/rootElements/appRoute";
import {ROUTE_COMMAND} from "../../../settings/routes";
import {IProduct} from "../../env/types";
import {CATALOG_SERVICE} from "../../services/catalogService";

export class Header_search_result implements OnInit, OnCreate, OnDestroy {
    name: string;
    productName: string;
    productDescription: string;
    productPrice: string;
    productImage: string;

    private product?: IProduct;

    constructor(readonly root: RootBehavior) {
        this.name = root.tagName;
        this.productName = "";
        this.productDescription = "";
        this.productPrice = "";
        this.productImage = "";
    }

    onCreate(): void {
        // The row is created inside a qsi-for loop, so the item arrives
        // through the parent channel (handleCirclesChannelData -> sendMessage).
        this.root.collect(
            this.root.onMessage$<IProduct>().subscribe((product: IProduct) => {
                this.applyProduct(product);
            })
        );
    }

    onInit(): void {
    }

    onDestroy(): void {
    }

    openProduct(): void {
        if (!this.product) return;
        // FIRST notify the parent header_search so it can close the dropdown,
        // then select the product and navigate (see Close-parent design in
        // execution_plan_v2).
        this.root.sendMessageToParent(this.product.id);
        CATALOG_SERVICE.selectProduct(this.product.id);
        ROUTE().SHOW_PAGE(ROUTE_COMMAND.PRODUCT);
    }

    private applyProduct(product: IProduct): void {
        this.product = product;
        this.productName = product.name;
        this.productDescription = product.description;
        this.productImage = product.image || "";
        this.productPrice = product.price + "₽";
        this.root.detectChanges();
    }
}