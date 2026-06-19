const ROWS = 9;
const COLUMNS = 9;
const MINA = 10;

function generateGrid(rowsCount, colsCount, minesCount) {
    let data = [
        { "Row": { type: "string" }, "Column": { type: "string" }, "Value": { type: "number" } }
    ];
    let table = [];
    
    
    for (let r = 0; r < rowsCount; r++) {
      table[r] = [];
        for (let c = 0; c < colsCount; c++) {
          table[r][c] = 0;
        }
    }

    
    let minePlaced = 0;
    while(minePlaced < minesCount){
      let rRow = Math.floor(Math.random() * rowsCount);
      let rColumn = Math.floor(Math.random() * colsCount);

      if(table[rRow][rColumn] !== -1){
        table[rRow][rColumn] = -1;
        minePlaced++;
      }
    }

    for (let r = 0; r < rowsCount; r++){
      for (let c = 0; c < colsCount; c++){
        if (table[r][c] === -1){
          continue;
        }

        let count = 0; 

        for (let ni = -1; ni <= 1; ni++){
          for (let nj = -1; nj <= 1; nj++){
            let nbi = ni + r; 
            let nbj = nj + c; 

            if (nbi >= 0 && nbi < rowsCount && nbj >= 0 && nbj < colsCount){
              if (table[nbi][nbj] === -1){
                ++count;
              }
            }
          }
        }
        table[r][c] = count;
      }
    }

    
    for (let r = 0; r < rowsCount; r++){
      for (let c = 0; c < colsCount; c++){
        data.push({
          "Row": `R${r}`,
          "Column": `C${c}`,
          "Value": table[r][c]
        });
      }
    }

    return data;
}

let sizes = [];

for (let i = 0; i <= 10; i++) {
  sizes.push({idx: i, width:45, height: 45});
}


let openedCells = new Set();
let flaggedCells = new Set();
let gameOver = false;
let isFlagMode = false;
const statusText = document.querySelector(".status-text");


const modeBtn = document.querySelector(".btn");
modeBtn.addEventListener("click", function() {
    if (gameOver) return;
    isFlagMode = !isFlagMode;
    
    
    if (isFlagMode) {
        modeBtn.innerText = "Mode: flag 🚩";
        modeBtn.style.backgroundColor = "red"; 
    } else {
        modeBtn.innerText = "Mode: demine 💣";
        modeBtn.style.backgroundColor = "black";
    }
});


const pivot = new WebDataRocks({
    container: "#pivotContainer",
    toolbar: false,
    report: {
        dataSource: { data: generateGrid(ROWS, COLUMNS, MINA) },
        slice: {
            rows: [{ uniqueName: "Row" }],
            columns: [{ uniqueName: "Column" }],
            measures: [{ uniqueName: "Value" }]
        },
        tableSizes: { columns: sizes, rows: sizes },
        options: {
            grid: { showTotals: "off", showGrandTotals: "off", showHeaders: false },
            configuratorButton: false,
            drillThrough: false
        }
    },
    
    
    customizeCell: function(cell, data) {
        if (data.type !== "value") return;
        let cellId = `${data.rowIndex}-${data.columnIndex}`;
        let val = data.value;

        
        let secretData = `<span class="secret-data" data-val="${val}" data-id="${cellId}" style="display:none;"></span>`;

        if (openedCells.has(cellId)) {
            cell.addClass("cell-openned");
            if (val === -1) cell.text = "💥";
            else if (val === 0) cell.text = "";
            else {
                let color = "black";
                switch(val) {
                    case 1: color = "blue"; break; case 2: color = "green"; break;
                    case 3: color = "red"; break; case 4: color = "darkblue"; break;
                    case 5: color = "brown"; break; case 6: color = "cyan"; break;
                }
                cell.text = `<span style="color: ${color}; font-weight: bold;">${val}</span>`;
            }
        } else if (flaggedCells.has(cellId)) {
            cell.addClass("cell-hidden");
            cell.text = `🚩` + secretData; 
        } else {
            cell.addClass("cell-hidden");
            cell.text = secretData; 
        }
    }
});
const doc = document.querySelector("#pivotContainer");

doc.addEventListener("mousedown", function(event) {
    if (gameOver) return;

    let cell = event.target.closest(".wdr-cell");
    if (!cell || cell.classList.contains("cell-openned")) return;

    
    event.stopPropagation();

    
    let secretSpan = cell.querySelector(".secret-data");
    if (!secretSpan) return;

    let val = secretSpan.getAttribute("data-val");
    let cellId = secretSpan.getAttribute("data-id");
    let secretHTML = `<span class="secret-data" data-val="${val}" data-id="${cellId}" style="display:none;"></span>`;

    
    if (isFlagMode) {
        if (flaggedCells.has(cellId)) {
            flaggedCells.delete(cellId);
            cell.innerHTML = secretHTML; 
        } else {
            
            flaggedCells.add(cellId);
            cell.innerHTML = `🚩` + secretHTML;
        }
        return; 
    }

  
    if (flaggedCells.has(cellId)) return; 

    
    openedCells.add(cellId);
    cell.classList.remove("cell-hidden");
    cell.classList.add("cell-openned");

   if (val === "-1") {
        cell.innerText = "💥";
        gameOver = true;
        
      
        statusText.innerText = "Game Over 💥";
        statusText.style.color = "red"; 
        
        
        return;
    }

    if (val === "0") {
        cell.innerText = "";
        return;
    }

    let color = "black";
    switch(val) {
        case "1": color = "blue"; break; case "2": color = "green"; break;
        case "3": color = "red"; break; case "4": color = "darkblue"; break;
        case "5": color = "brown"; break; case "6": color = "cyan"; break;
        case "7": color = "black"; break; case "8": color = "gray"; break;
    }
    cell.innerHTML = `<span style="color: ${color}; font-weight: bold;">${val}</span>`;
});


