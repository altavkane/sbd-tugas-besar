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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.8807517822423849, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.9027149321266968, 500, 1500, "GET riwayat"], "isController": false}, {"data": [0.9804878048780488, 500, 1500, "POST sewa-1"], "isController": false}, {"data": [0.5, 500, 1500, "Post login admin-0"], "isController": false}, {"data": [0.0, 500, 1500, "Post login admin-1"], "isController": false}, {"data": [0.8682926829268293, 500, 1500, "POST sewa"], "isController": false}, {"data": [0.9608294930875576, 500, 1500, "POST login admin-1"], "isController": false}, {"data": [0.0, 500, 1500, "Post login admin"], "isController": false}, {"data": [0.8986175115207373, 500, 1500, "POST login admin-0"], "isController": false}, {"data": [0.0, 500, 1500, " POST login admin"], "isController": false}, {"data": [0.8317972350230415, 500, 1500, "POST login admin"], "isController": false}, {"data": [0.0, 500, 1500, "GET dashboard"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, " POST login admin-0"], "isController": false}, {"data": [0.0, 500, 1500, " POST login admin-1"], "isController": false}, {"data": [0.9390243902439024, 500, 1500, "POST sewa-0"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1543, 0, 0.0, 610.7064160725856, 3, 13450, 170.0, 702.0, 2972.3999999999996, 9184.879999999961, 12.511960558537812, 26.045612869662346, 5.049075666750458], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["GET riwayat", 221, 0, 0.0, 317.07692307692304, 7, 8221, 89.0, 586.2, 762.0999999999993, 6109.960000000001, 2.125040866170503, 9.919840330463085, 0.6629672265332025], "isController": false}, {"data": ["POST sewa-1", 205, 0, 0.0, 125.29268292682933, 3, 635, 81.0, 267.40000000000003, 427.8999999999999, 621.22, 2.0667822720490383, 4.642186743860144, 0.7765694155290962], "isController": false}, {"data": ["Post login admin-0", 3, 0, 0.0, 732.6666666666666, 527, 945, 726.0, 945.0, 945.0, 945.0, 0.14352006888963306, 0.08087019506769363, 0.03405798509783285], "isController": false}, {"data": ["Post login admin-1", 3, 0, 0.0, 11007.333333333334, 9503, 12762, 10757.0, 12762.0, 12762.0, 12762.0, 0.10040832719726889, 0.327013448440324, 0.02627874188366022], "isController": false}, {"data": ["POST sewa", 205, 0, 0.0, 422.36585365853665, 19, 7692, 271.0, 789.4000000000002, 1012.5999999999999, 6256.999999999999, 1.9572274202787854, 5.706839555088791, 1.511415543846668], "isController": false}, {"data": ["POST login admin-1", 217, 0, 0.0, 278.11520737327186, 5, 12926, 81.0, 396.40000000000003, 555.6999999999999, 9912.619999999984, 1.8272607088424262, 2.40866558129205, 0.4725050418080618], "isController": false}, {"data": ["Post login admin", 3, 0, 0.0, 11740.666666666666, 10448, 13290, 11484.0, 13290.0, 13290.0, 13290.0, 0.09866473722291653, 0.37693012892192335, 0.04923601632901401], "isController": false}, {"data": ["POST login admin-0", 217, 0, 0.0, 409.80184331797244, 70, 7251, 190.0, 615.2, 798.6999999999998, 6649.579999999997, 1.82323830648888, 1.021641305694889, 0.4458239729580991], "isController": false}, {"data": [" POST login admin", 3, 0, 0.0, 10558.333333333334, 8443, 13291, 9941.0, 13291.0, 13291.0, 13291.0, 0.10600706713780919, 0.40498012367491165, 0.05290001104240283], "isController": false}, {"data": ["POST login admin", 217, 0, 0.0, 688.2396313364048, 76, 13450, 282.0, 938.0000000000001, 1569.6999999999912, 10921.339999999982, 1.822993237283152, 3.4245442516906794, 0.9171655789263662], "isController": false}, {"data": ["GET dashboard", 38, 0, 0.0, 7019.368421052632, 6421, 11771, 6827.5, 7720.100000000001, 8929.549999999992, 11771.0, 0.34853112474662706, 1.1351086924121105, 0.11708467471957003], "isController": false}, {"data": [" POST login admin-0", 3, 0, 0.0, 443.3333333333333, 369, 520, 441.0, 520.0, 520.0, 520.0, 0.14779781259237365, 0.08328060338456991, 0.03507311373041679], "isController": false}, {"data": [" POST login admin-1", 3, 0, 0.0, 10114.0, 8002, 12769, 9571.0, 12769.0, 12769.0, 12769.0, 0.10799913600691194, 0.3517354673662611, 0.028265398876808987], "isController": false}, {"data": ["POST sewa-0", 205, 0, 0.0, 296.7073170731706, 13, 7450, 145.0, 534.0000000000002, 714.3999999999994, 6207.119999999998, 1.95876091650901, 1.3117502364845497, 0.7766180977565021], "isController": false}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1543, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
