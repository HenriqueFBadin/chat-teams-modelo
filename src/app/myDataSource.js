const path = require("path");
const fs = require("fs");

/**
 * A data source that searches through a local directory of files for a given query.
 */
class MyDataSource {
    /**
     * Creates a new instance of the MyDataSource instance.
     */
    constructor(name) {
        this.name = name;
    }

    /**
     * Initializes the data source.
     */
    init() {
        const filePath = path.join(__dirname, "../data");
        const files = fs.readdirSync(filePath);
        this._data = files.map(file => {
            const data = 
            {
                content:fs.readFileSync(path.join(filePath, file), "utf-8"),
                citation:file
            };
            return data;
        });
        console.log("[DS] Loaded docs:", this._data.map(d => d.citation));
    }

    /**
     * Renders the data source as a string of text.
     */

    async renderData(context, memory, tokenizer, maxTokens) {
        const queryRaw = memory.getValue("temp.input");
        console.log("[DS] Query Raw:", queryRaw);
        if (!queryRaw) {
            return { output: "", length: 0, tooLong: false };
        }

        const query = norm(queryRaw);
        console.log("[DS] Query:", query);

        // 1) atalho: match "quase exato" (normalizado)
        for (let data of this._data) {
            const contentN = norm(data.content);
            if (contentN.includes(query)) {
                const snippet = makeSnippet(data.content);
                const out = this.formatDocument(`${snippet}\n Citation title:${data.citation}`);
                console.log("[DS] INJECT (near-exact) from:", data.citation, "chars:", (data.content || "").length);
                return { output: out, length: snippet.length, tooLong: false };
            }
        }

        // 2) fallback: ranking por tokens (pergunta "natural")
        const qTokens = tokensOf(queryRaw);
        console.log("[DS] qTokens:", qTokens);

        if (qTokens.length > 0) {
            let best = { idx: -1, score: 0 };
            this._data.forEach((d, i) => {
                const c = norm(d.content);
                let s = 0;
                for (const t of qTokens) if (c.includes(t)) s++;
                if (s > best.score) best = { idx: i, score: s };
            });
            console.log("[DS] best:", best, "of", qTokens.length);

            // ajuste o limiar se quiser mais/menos agressivo (0.5 é razoável)
            const needed = Math.ceil(qTokens.length * 0.5);
            if (best.idx >= 0 && best.score >= Math.max(1, needed)) {
                const data = this._data[best.idx];
                const snippet = makeSnippet(data.content);
                const out = this.formatDocument(`${snippet}\n Citation title:${data.citation}`);
                console.log("[DS] INJECT (tokens) from:", data.citation, "score:", best.score, "/", qTokens.length);
                return { output: out, length: snippet.length, tooLong: false };
            }
        }

        // 3) (opcional) gatilhos de demo
        if (query.includes("perksplus")) {
            const d = this._data[0];
            const out = this.formatDocument(`${makeSnippet(d.content)}\n Citation title:${d.citation}`);
            console.log("[DS] INJECT (demo) from:", d.citation);
            return { output: out, length: d.content.length, tooLong: false };
        } else if (query.includes("company") || query.includes("history")) {
            const d = this._data[1];
            const out = this.formatDocument(`${makeSnippet(d.content)}\n Citation title:${d.citation}`);
            console.log("[DS] INJECT (demo) from:", d.citation);
            return { output: out, length: d.content.length, tooLong: false };
        } else if (query.includes("northwind") || query.includes("health")) {
            const d = this._data[2];
            const out = this.formatDocument(`${makeSnippet(d.content)}\n Citation title:${d.citation}`);
            console.log("[DS] INJECT (demo) from:", d.citation);
            return { output: out, length: d.content.length, tooLong: false };
        }

        // 4) nada relevante → NÃO injeta contexto; o prompt cuidará do disclaimer
        console.log("[DS] NO_CONTEXT for query");
        return { output: "", length: 0, tooLong: false };
    }

    // Antigo renderData
    // async renderData(context, memory, tokenizer, maxTokens) {
    //     const query = memory.getValue("temp.input");
    //     if(!query) {
    //         return { output: "", length: 0, tooLong: false };
    //     }
    //     for (let data of this._data) {
    //         if (data.content.includes(query)) {
    //             return { output: this.formatDocument(`${data.content}\n Citation title:${data.citation}`), length: data.content.length, tooLong: false };
    //         }
    //     }
    //     if (query.toLocaleLowerCase().includes("perksplus")) {
    //         return { output: this.formatDocument(`${this._data[0].content}\n Citation title:${this._data[0].citation}`), length: this._data[0].content.length, tooLong: false };
    //     } else if (query.toLocaleLowerCase().includes("company") || query.toLocaleLowerCase().includes("history")) {
    //         return { output: this.formatDocument(`${this._data[1].content}\n Citation title:${this._data[1].citation}`), length: this._data[1].content.length, tooLong: false };
    //     } else if (query.toLocaleLowerCase().includes("northwind") || query.toLocaleLowerCase().includes("health")) {
    //         return { output: this.formatDocument(`${this._data[2].content}\n Citation title:${this._data[2].citation}`), length: this._data[2].content.length, tooLong: false };
    //     }
    //     return { output: "", length: 0, tooLong: false };
    // }

    /**
     * Formats the result string 
     */
    formatDocument(result) {
        return `<context>${result}</context>`;
    }
}

//--- Helpers (not part of the class) ---//
function norm(s) {
  return s?.toString()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().trim();
}

// Alternativa mais simples, mas menos robusta
// function tokensOf(s) {
//   return norm(s).split(/\s+/).filter(t => t.length >= 3 || /^\d+$/.test(t));
// }

function tokensOf(s) {
  return norm(s)
    .replace(/[^a-z0-9\s]/g, " ")         // <<< remove ? , . ! etc.
    .split(/\s+/)
    .filter(t => t && (t.length >= 3 || /^\d+$/.test(t)));
}

function makeSnippet(text, maxChars = 1500) {
  if (!text) return "";
  if (text.length <= maxChars) return text;
  // pega os primeiros parágrafos até ~maxChars
  const parts = text.split(/\n{2,}/);
  let acc = "";
  for (const p of parts) {
    if ((acc + "\n\n" + p).length > maxChars) break;
    acc = acc ? acc + "\n\n" + p : p;
  }
  return acc || text.slice(0, maxChars);
}
//----------------------------------------//

module.exports = {
  MyDataSource,
};