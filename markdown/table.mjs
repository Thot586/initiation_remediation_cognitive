// Construction des nœuds mdast `table` à partir des jetons de micromark-extension-gfm-table
// (équivalent minimal de mdast-util-gfm-table, sans dépendance supplémentaire).

/** @returns {import("mdast-util-from-markdown").Extension} */
export function gfmTableFromMarkdown() {
  return {
    enter: {
      table(token) {
        const align = /** @type {any} */ (token)._align || [];
        this.enter({ type: "table", align: align.map((d) => (d === "none" ? null : d)), children: [] }, token);
        this.data.inTable = true;
      },
      tableRow(token) {
        this.enter({ type: "tableRow", children: [] }, token);
      },
      tableHeader(token) {
        this.enter({ type: "tableCell", children: [] }, token);
      },
      tableData(token) {
        this.enter({ type: "tableCell", children: [] }, token);
      }
    },
    exit: {
      table(token) {
        this.exit(token);
        this.data.inTable = undefined;
      },
      tableRow(token) {
        this.exit(token);
      },
      tableHeader(token) {
        this.exit(token);
      },
      tableData(token) {
        this.exit(token);
      }
    }
  };
}
