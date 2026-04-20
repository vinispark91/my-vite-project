import type { PDFDocumentProxy } from "pdfjs-dist";
import type { RenderParameters } from "pdfjs-dist/types/src/display/api";

const PDFView = {
    dataPDF: "",
    numPages: 0,
    //currPage: 1,
    scale: 1.0,
    pdfScroll: null as IScroll | null,
    currentRenderingId: 0,

    LoadScroller(scaleForZoom?: number) {
        log.info("PDFView.LoadScroller");
        if (sap.ui.Device.system.desktop === true) {
            return;
        }
        PDFView.pdfScroll?.destroy();

        const wrapper = document.getElementById("pdfWrapper")!;
        const options = {
            zoom: true,
            scrollbars: true,
            scrollX: true,
            scrollY: true,
        } as IScrollOptions & { startZoom?: number };
        if (scaleForZoom) {
            options.zoomMin = scaleForZoom;
            options.startZoom = scaleForZoom;
        }

        PDFView.pdfScroll = new IScroll(wrapper, options);
    },

    /*ZoomOut() {
        //PDFView.scale = parseFloat(PDFView.scale) + 0.25;
        PDFView.scale += 0.25;
        PDFView.Render();
    },*/

    /*ZoomIn() {
        //PDFView.scale = parseFloat(PDFView.scale) - 0.25;
        PDFView.scale -= 0.25;
        PDFView.Render();
    },*/

    MakeBinary(pdfBase64: string) {
        const raw = window.atob(pdfBase64);
        const rawLength = raw.length;

        const array = new Uint8Array(rawLength);
        for (let i = 0; i < rawLength; i++) {
            array[i] = raw.charCodeAt(i);
        }
        return array;
    },

    async RenderPage(
        div: HTMLElement,
        pdf: PDFDocumentProxy,
        pageNumber: number,
        callback: () => void,
        myRenderingId: number,
    ) {
        const page = await pdf.getPage(pageNumber);
        if (myRenderingId !== PDFView.CurrentRenderingId()) {
            console.log(`Rendering is cancelled from inside RenderPage. myRenderingId = ${myRenderingId}`);
            return;
        }

        // Create viewport with 100% width
        const pageWidth = document.getElementById("pdfWrapper")!.offsetWidth - 30;
        // TODO test to figure out what is happening here
        const viewport = page.getViewport(pageWidth / page.getViewport(PDFView.scale).width);
        //const pageDisplayWidth = viewport.width;
        const pageDisplayHeight = viewport.height;

        const pdfScroller = document.getElementById("pdfScroller")!;
        pdfScroller.style.width = `${viewport.width + 30}px`;

        // Create page div pr PDF page
        const pageDivHolder = document.createElement("div");
        pageDivHolder.id = `Page${pageNumber}`;
        pageDivHolder.className = "pdfPage";
        pageDivHolder.style.width = `${pageWidth}px`;
        pageDivHolder.style.height = `${pageDisplayHeight}px`;
        div.appendChild(pageDivHolder);

        // Create canvas
        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");
        let canvasWidth = (pageWidth - viewport.width) / 2;
        if (canvasWidth < 0) {
            canvasWidth = 0;
        }
        canvas.width = viewport.width;
        canvas.height = pageDisplayHeight;
        canvas.style.left = `${canvasWidth}px`;
        pageDivHolder.appendChild(canvas);

        // Render PDF page into canvas context
        const renderContext = {
            canvasContext: context,
            viewport: viewport,
        } as RenderParameters;
        await page.render(renderContext).promise
        callback();

        const formDiv = document.createElement("div");
        pageDivHolder.appendChild(formDiv);
    },

    // Just used by gPdfOnOrientationChange which is only used by Z_TRAVEL_REQUEST_BOUVET
    // TODO check if we can make it a empty function
    Show(dataPDF: string, scaleForZoom?: number) {
        PDFView.currentRenderingId = PDFView.CurrentRenderingId() + 1;
        log.info(`PDFView Show, Rendering id = ${PDFView.currentRenderingId}, scaleForZoom = ${scaleForZoom}`);
        if (scaleForZoom) {
            PDFView.scale = scaleForZoom;
        }
        PDFView.LoadScroller(scaleForZoom);
        PDFView.dataPDF = dataPDF;
        PDFView.Render();
    },

    CurrentRenderingId() {
        return PDFView.currentRenderingId || 0;
    },

    AfterRender() {
        if (sap.ui.Device.system.desktop === true) {
            return;
        }

        setTimeout(function () {
            PDFView.pdfScroll?.refresh();
        });
    },

    async Render() {
        // Delete Old
        const divScroller = document.getElementById("pdfScroller");
        if (divScroller) {
            while (divScroller.hasChildNodes()) {
                divScroller.removeChild(divScroller.lastChild!);
            }
        }

        const myRenderingId = PDFView.CurrentRenderingId();

        // Create Array
        const pdfArray = PDFView.MakeBinary(PDFView.dataPDF);

        PDFJS.useOnlyCssZoom = true;
        const pdf = await PDFJS.getDocument(pdfArray);
        const view = document.getElementById("pdfScroller")!;
        let pageNumber = 1;
        PDFView.numPages = pdf.numPages;
        PDFView.RenderPage(
            view,
            pdf,
            pageNumber++,
            function pageRenderingComplete() {
                if (pageNumber > pdf.numPages) {
                    console.log(`PDFView After render, Rendering id = ${myRenderingId}`);
                    PDFView.AfterRender();
                    return;
                }

                if (myRenderingId !== PDFView.CurrentRenderingId()) {
                    console.log(`Cancelling rendering for rendering id ${myRenderingId}`);
                    return;
                }
                    
                PDFView.RenderPage(
                    view,
                    pdf,
                    pageNumber++,
                    pageRenderingComplete,
                    myRenderingId,
                );
            },
            myRenderingId,
        );
    },
};

export default PDFView;