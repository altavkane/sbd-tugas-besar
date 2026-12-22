/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 100.0, "KoPercent": 0.0};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.03254437869822485, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.0, 500, 1500, "GET riwayat"], "isController": false}, {"data": [0.0, 500, 1500, "POST sewa-1"], "isController": false}, {"data": [0.07692307692307693, 500, 1500, "Post login admin-0"], "isController": false}, {"data": [0.0, 500, 1500, "Post login admin-1"], "isController": false}, {"data": [0.0, 500, 1500, "POST sewa"], "isController": false}, {"data": [0.041666666666666664, 500, 1500, "POST login admin-1"], "isController": false}, {"data": [0.0, 500, 1500, "Post login admin"], "isController": false}, {"data": [0.09375, 500, 1500, "POST login admin-0"], "isController": false}, {"data": [0.0, 500, 1500, " POST login admin"], "isController": false}, {"data": [0.041666666666666664, 500, 1500, "POST login admin"], "isController": false}, {"data": [0.0, 500, 1500, "GET dashboard"], "isController": false}, {"data": [0.11538461538461539, 500, 1500, " POST login admin-0"], "isController": false}, {"data": [0.0, 500, 1500, " POST login admin-1"], "isController": false}, {"data": [0.0, 500, 1500, "POST sewa-0"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 338, 0, 0.0, 29728.443786982236, 15, 75835, 24307.0, 57775.1, 63980.05000000002, 73757.61, 2.3641984807576626, 5.447850690898535, 0.8561503478099688], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["GET riwayat", 32, 0, 0.0, 28462.843750000004, 9845, 52693, 22900.0, 49190.399999999994, 51660.799999999996, 52693.0, 0.2538050935509712, 1.2113600953950239, 0.07908172623154956], "isController": false}, {"data": ["POST sewa-1", 19, 0, 0.0, 21955.526315789473, 1755, 52713, 17486.0, 44962.0, 52713.0, 52713.0, 0.16378463182938816, 0.36787563789803973, 0.06157918286554144], "isController": false}, {"data": ["Post login admin-0", 13, 0, 0.0, 11781.153846153848, 538, 21338, 14857.0, 20763.2, 21338.0, 21338.0, 0.30576004892160785, 0.1722886213161794, 0.07255829285932686], "isController": false}, {"data": ["Post login admin-1", 13, 0, 0.0, 31083.999999999996, 8902, 58074, 26433.0, 56557.6, 58074.0, 58074.0, 0.12993113649765622, 0.42316439474578477, 0.03400541463024597], "isController": false}, {"data": ["POST sewa", 19, 0, 0.0, 50794.31578947369, 23722, 73757, 54857.0, 73228.0, 73757.0, 73757.0, 0.15070872762173695, 0.43946900456885407, 0.11641660502811908], "isController": false}, {"data": ["POST login admin-1", 48, 0, 0.0, 23284.85416666666, 15, 55663, 18488.0, 47226.1, 52610.55, 55663.0, 0.3523452983924246, 0.6420953993246715, 0.09107558219555165], "isController": false}, {"data": ["Post login admin", 13, 0, 0.0, 42865.61538461539, 9440, 72931, 47771.0, 71215.8, 72931.0, 72931.0, 0.12923621397540536, 0.4937227237029158, 0.06449189974749232], "isController": false}, {"data": ["POST login admin-0", 48, 0, 0.0, 19232.499999999996, 100, 53747, 17513.0, 45796.3, 51550.049999999996, 53747.0, 0.35856216571548094, 0.20088147699599607, 0.08681009464547167], "isController": false}, {"data": [" POST login admin", 13, 0, 0.0, 39248.61538461538, 9061, 67267, 42512.0, 65923.8, 67267.0, 67267.0, 0.1370325083273601, 0.523507004469368, 0.06838243335476663], "isController": false}, {"data": ["POST login admin", 48, 0, 0.0, 42517.74999999999, 115, 75835, 46081.5, 70502.6, 73939.5, 75835.0, 0.35162259175152, 0.8377720153285474, 0.176018755494103], "isController": false}, {"data": ["GET dashboard", 27, 0, 0.0, 36688.48148148148, 11051, 60174, 28400.0, 59817.6, 60112.4, 60174.0, 0.20315721358595054, 0.661649714169087, 0.06824812643903026], "isController": false}, {"data": [" POST login admin-0", 13, 0, 0.0, 11146.384615384613, 373, 20796, 14307.0, 20224.8, 20796.0, 20796.0, 0.3102033024720817, 0.17479229055311635, 0.07361269775460533], "isController": false}, {"data": [" POST login admin-1", 13, 0, 0.0, 28101.384615384617, 8517, 52960, 22734.0, 51813.2, 52960.0, 52960.0, 0.1378228234595649, 0.4488663244508291, 0.036070817077308005], "isController": false}, {"data": ["POST sewa-0", 19, 0, 0.0, 28838.368421052633, 10065, 48355, 29789.0, 43734.0, 48355.0, 48355.0, 0.1528375497727547, 0.10238921791416965, 0.06059770039818204], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": []}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 338, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
