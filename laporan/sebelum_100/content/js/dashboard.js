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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.023333333333333334, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.0, 500, 1500, "GET riwayat"], "isController": false}, {"data": [0.0, 500, 1500, "POST sewa-1"], "isController": false}, {"data": [0.06, 500, 1500, "Post login admin-0"], "isController": false}, {"data": [0.0, 500, 1500, "Post login admin-1"], "isController": false}, {"data": [0.0, 500, 1500, "POST sewa"], "isController": false}, {"data": [0.028985507246376812, 500, 1500, "POST login admin-1"], "isController": false}, {"data": [0.0, 500, 1500, "Post login admin"], "isController": false}, {"data": [0.057971014492753624, 500, 1500, "POST login admin-0"], "isController": false}, {"data": [0.0, 500, 1500, " POST login admin"], "isController": false}, {"data": [0.014492753623188406, 500, 1500, "POST login admin"], "isController": false}, {"data": [0.0, 500, 1500, "GET dashboard"], "isController": false}, {"data": [0.08, 500, 1500, " POST login admin-0"], "isController": false}, {"data": [0.0, 500, 1500, " POST login admin-1"], "isController": false}, {"data": [0.0, 500, 1500, "POST sewa-0"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 450, 0, 0.0, 62391.85555555556, 20, 158951, 49184.5, 118023.40000000001, 141016.6, 152508.31, 2.1268953000340303, 4.82229660529786, 0.745327255336144], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["GET riwayat", 23, 0, 0.0, 72652.78260869565, 10827, 106859, 83759.0, 106091.4, 106713.4, 106859.0, 0.1188796369519261, 0.5977699407669287, 0.037018650535216795], "isController": false}, {"data": ["POST sewa-1", 15, 0, 0.0, 57932.6, 1688, 106009, 66128.0, 105144.4, 106009.0, 106009.0, 0.0813105085701276, 0.18263102510868504, 0.030528496284109755], "isController": false}, {"data": ["Post login admin-0", 25, 0, 0.0, 28413.68, 455, 49223, 42501.0, 47827.4, 48963.8, 49223.0, 0.33914860135116803, 0.19110228806603902, 0.080481552859701], "isController": false}, {"data": ["Post login admin-1", 25, 0, 0.0, 57733.28, 8896, 113926, 51395.0, 102335.60000000002, 111819.4, 113926.0, 0.13355771028661484, 0.43497555059166065, 0.03495455698907498], "isController": false}, {"data": ["POST sewa", 15, 0, 0.0, 120570.46666666666, 52725, 148387, 131585.0, 147481.6, 148387.0, 148387.0, 0.07676482328737678, 0.2238074424775591, 0.059257845684793406], "isController": false}, {"data": ["POST login admin-1", 69, 0, 0.0, 52630.39130434782, 20, 113663, 49533.0, 104501.0, 106387.0, 113663.0, 0.3356455582904453, 0.6720939372804926, 0.0869279052190452], "isController": false}, {"data": ["Post login admin", 25, 0, 0.0, 86147.32, 9352, 158951, 92505.0, 148677.40000000002, 157112.9, 158951.0, 0.13323314201054143, 0.5089922378371465, 0.06648646051502603], "isController": false}, {"data": ["POST login admin-0", 69, 0, 0.0, 36860.101449275346, 180, 105030, 42770.0, 89957.0, 98093.0, 105030.0, 0.3354236546594721, 0.18808714330854115, 0.08101704158767196], "isController": false}, {"data": [" POST login admin", 25, 0, 0.0, 83011.11999999998, 9146, 157735, 91801.0, 147853.40000000002, 155931.69999999998, 157735.0, 0.1341417610130386, 0.512463446370124, 0.06693988269302999], "isController": false}, {"data": ["POST login admin", 69, 0, 0.0, 89491.0724637681, 206, 158652, 98707.0, 144921.0, 151300.5, 158652.0, 0.3353421461897356, 0.8595278251968314, 0.1678466796875], "isController": false}, {"data": ["GET dashboard", 25, 0, 0.0, 79223.40000000001, 14763, 112860, 95829.0, 112146.2, 112714.8, 112860.0, 0.12411382727326888, 0.4042183730042497, 0.041694488849613756], "isController": false}, {"data": [" POST login admin-0", 25, 0, 0.0, 27984.72, 354, 49201, 41910.0, 47705.6, 48919.6, 49201.0, 0.34037686526522165, 0.19179438599417276, 0.08077302564399304], "isController": false}, {"data": [" POST login admin-1", 25, 0, 0.0, 55025.880000000005, 8685, 112921, 50007.0, 101608.40000000001, 110837.79999999999, 112921.0, 0.13447439338601144, 0.4379610370530744, 0.03519447014399518], "isController": false}, {"data": ["POST sewa-0", 15, 0, 0.0, 62637.466666666674, 10923, 106652, 49104.0, 102111.2, 106652.0, 106652.0, 0.07743374252764385, 0.05183422790815326, 0.03070126900998379], "isController": false}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 450, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
