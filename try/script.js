const input = document.getElementById("expression");

function addInput(val) { input.value += val; }
function removeLast() { input.value = input.value.slice(0,-1); }
function clearInput() {
    input.value = "";
    document.getElementById("table-container").innerHTML = "";
}

document.getElementById("generate-btn").addEventListener("click", generateTable);

function generateTable() {
    let rawExpr = input.value.trim();
    if (!rawExpr) return;

    let variables = [...new Set(rawExpr.match(/[P-Z]/g))].sort();
    let container = document.getElementById("table-container");

    // Replace symbols with JS operators
    let jsExpr = rawExpr
        .replace(/~/g, "!")
        .replace(/¬/g, "!")
        .replace(/∧/g, "&&")
        .replace(/∨/g, "||");

    let html = "<table><thead><tr>";
    variables.forEach(v => html += `<th>${v}</th>`);
    html += "<th>Result</th></tr></thead><tbody>";

    let rows = Math.pow(2, variables.length);

    for (let i=0;i<rows;i++){
        let values = {};
        html += "<tr>";
        variables.forEach((v,index)=>{
            let val = !!(i & (1<<(variables.length-1-index)));
            values[v] = val;
            html += `<td>${val ? "T":"F"}</td>`;
        });

        let expr = jsExpr;
        variables.forEach(v => {
            let regex = new RegExp(`\\b${v}\\b`,"g");
            expr = expr.replace(regex, values[v]);
        });

        // Handle implication → and biconditional ↔
        expr = expr
            .replace(/([!()A-Za-z0-9\s]+)→([!()A-Za-z0-9\s]+)/g, "(!$1 || $2)")
            .replace(/([!()A-Za-z0-9\s]+)↔([!()A-Za-z0-9\s]+)/g, "(($1 && $2) || (!$1 && !$2))");

        try{
            let result = eval(expr);
            html += `<td class="${result?"true":"false"}">${result?"T":"F"}</td>`;
        }catch{
            html += "<td>Error</td>";
        }

        html += "</tr>";
    }

    html += "</tbody></table>";
    container.innerHTML = html;
}