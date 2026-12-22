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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.9998075072184793, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.9983844911147012, 500, 1500, "GET riwayat"], "isController": false}, {"data": [1.0, 500, 1500, "POST sewa-1"], "isController": false}, {"data": [1.0, 500, 1500, "Post login admin-0"], "isController": false}, {"data": [1.0, 500, 1500, "Post login admin-1"], "isController": false}, {"data": [1.0, 500, 1500, "POST sewa"], "isController": false}, {"data": [1.0, 500, 1500, "POST login admin-1"], "isController": false}, {"data": [1.0, 500, 1500, "Post login admin"], "isController": false}, {"data": [1.0, 500, 1500, "POST login admin-0"], "isController": false}, {"data": [1.0, 500, 1500, " POST login admin"], "isController": false}, {"data": [1.0, 500, 1500, "POST login admin"], "isController": false}, {"data": [1.0, 500, 1500, "GET dashboard"], "isController": false}, {"data": [1.0, 500, 1500, " POST login admin-0"], "isController": false}, {"data": [1.0, 500, 1500, " POST login admin-1"], "isController": false}, {"data": [1.0, 500, 1500, "POST sewa-0"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 10390, 0, 0.0, 46.21270452358058, 2, 638, 14.0, 118.0, 225.0, 304.0, 87.14834510409153, 190.26114687830267, 34.89153736044941], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["GET riwayat", 1238, 0, 0.0, 94.83925686591269, 5, 638, 9.0, 276.10000000000014, 303.04999999999995, 393.0, 10.492681397103071, 48.69317071213354, 3.273806449545289], "isController": false}, {"data": ["POST sewa-1", 1308, 0, 0.0, 14.56422018348623, 2, 232, 3.0, 42.0, 83.0, 151.64000000000033, 11.110544824422814, 24.955325289230927, 4.163940858964884], "isController": false}, {"data": ["Post login admin-0", 13, 0, 0.0, 210.69230769230768, 200, 254, 203.0, 243.2, 254.0, 254.0, 0.4662506276450757, 0.2627213009289147, 0.11064345948999355], "isController": false}, {"data": ["Post login admin-1", 13, 0, 0.0, 6.923076923076923, 4, 22, 5.0, 16.799999999999997, 22.0, 22.0, 0.4699078257726369, 1.5304126942888125, 0.12298368877643232], "isController": false}, {"data": ["POST sewa", 1308, 0, 0.0, 39.81651376146789, 12, 365, 16.0, 109.0, 183.0999999999999, 305.28000000000065, 11.109318067929914, 32.38158295307842, 8.568152133638812], "isController": false}, {"data": ["POST login admin-1", 1271, 0, 0.0, 18.24311565696302, 3, 303, 5.0, 60.799999999999955, 91.39999999999986, 162.27999999999997, 10.70369871319814, 14.040668304819611, 2.7723440236980395], "isController": false}, {"data": ["Post login admin", 13, 0, 0.0, 217.84615384615387, 206, 258, 209.0, 249.2, 258.0, 258.0, 0.4661503155479059, 1.7808398773666092, 0.23261993285642568], "isController": false}, {"data": ["POST login admin-0", 1271, 0, 0.0, 71.70416994492531, 52, 375, 56.0, 111.79999999999995, 164.79999999999973, 260.28, 10.697392563165957, 5.998732459453432, 2.619492836492333], "isController": false}, {"data": [" POST login admin", 13, 0, 0.0, 219.30769230769232, 205, 274, 209.0, 264.0, 274.0, 274.0, 0.4663677130044843, 1.781670403587444, 0.2327284192825112], "isController": false}, {"data": ["POST login admin", 1271, 0, 0.0, 90.05979543666405, 56, 411, 62.0, 177.79999999999995, 228.0, 333.47999999999956, 10.69703243616287, 20.03045427144877, 5.39002205579121], "isController": false}, {"data": ["GET dashboard", 1337, 0, 0.0, 13.908002991772635, 4, 259, 5.0, 29.200000000000045, 73.19999999999982, 134.85999999999967, 11.381435576137292, 37.067468404704954, 3.8234510138586217], "isController": false}, {"data": [" POST login admin-0", 13, 0, 0.0, 205.07692307692307, 200, 226, 204.0, 220.79999999999998, 226.0, 226.0, 0.466803116808503, 0.26303261562354124, 0.1107745677582678], "isController": false}, {"data": [" POST login admin-1", 13, 0, 0.0, 13.923076923076923, 4, 70, 5.0, 56.39999999999999, 70.0, 70.0, 0.47019675925925924, 1.5313537032515914, 0.12305930808738426], "isController": false}, {"data": ["POST sewa-0", 1308, 0, 0.0, 25.1269113149847, 9, 231, 12.0, 57.100000000000136, 100.54999999999995, 185.73000000000025, 11.109695502611798, 7.429265471716143, 4.404820677793349], "isController": false}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 10390, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
