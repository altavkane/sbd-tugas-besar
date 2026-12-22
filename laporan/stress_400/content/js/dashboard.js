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

    var data = {"OkPercent": 99.91222020189353, "KoPercent": 0.08777979810646436};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.056900119129726, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.03166730255627623, 500, 1500, "GET riwayat"], "isController": false}, {"data": [0.053015873015873016, 500, 1500, "POST sewa-1"], "isController": false}, {"data": [0.295, 500, 1500, "Post login admin-0"], "isController": false}, {"data": [0.28, 500, 1500, "Post login admin-1"], "isController": false}, {"data": [0.030973451327433628, 500, 1500, "POST sewa"], "isController": false}, {"data": [0.07640067911714771, 500, 1500, "POST login admin-1"], "isController": false}, {"data": [0.195, 500, 1500, "Post login admin"], "isController": false}, {"data": [0.07809847198641766, 500, 1500, "POST login admin-0"], "isController": false}, {"data": [0.21, 500, 1500, " POST login admin"], "isController": false}, {"data": [0.05191873589164785, 500, 1500, "POST login admin"], "isController": false}, {"data": [0.035130111524163565, 500, 1500, "GET dashboard"], "isController": false}, {"data": [0.3, 500, 1500, " POST login admin-0"], "isController": false}, {"data": [0.285, 500, 1500, " POST login admin-1"], "isController": false}, {"data": [0.04825396825396826, 500, 1500, "POST sewa-0"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 15949, 14, 0.08777979810646436, 3314.7110790645133, 4, 30024, 2892.0, 5649.0, 5884.0, 7842.5, 113.04292356543434, 273.60159168169866, 43.45346659753133], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["GET riwayat", 2621, 1, 0.03815337657382678, 2849.5097291110314, 8, 30013, 2861.0, 3399.2000000000007, 3671.000000000001, 4509.120000000001, 18.740704724859857, 86.91704408239546, 5.845193281393004], "isController": false}, {"data": ["POST sewa-1", 1575, 0, 0.0, 2674.0311111111128, 4, 4803, 2768.0, 3240.6000000000004, 3468.0, 4335.68, 13.072709163346614, 29.362530347360558, 4.901966029112716], "isController": false}, {"data": ["Post login admin-0", 100, 0, 0.0, 2265.9600000000005, 202, 4933, 2592.0, 4410.0, 4522.25, 4932.62, 2.8953616306676704, 1.6314684188430137, 0.687082886965082], "isController": false}, {"data": ["Post login admin-1", 100, 0, 0.0, 2266.34, 4, 4738, 2591.5, 4263.6, 4441.699999999999, 4737.98, 2.6969443620378115, 8.786139054451306, 0.7058409072520834], "isController": false}, {"data": ["POST sewa", 1582, 7, 0.4424778761061947, 5498.813527180781, 16, 30023, 5602.0, 6196.4, 7172.199999999999, 8394.17, 11.3116348243908, 32.95996194299851, 8.68787722952537], "isController": false}, {"data": ["POST login admin-1", 1767, 0, 0.0, 2634.0118845500874, 4, 4880, 2758.0, 3351.0, 3702.9999999999995, 4395.48, 14.525158034048221, 20.37888964897535, 3.764731884139876], "isController": false}, {"data": ["Post login admin", 100, 0, 0.0, 4532.48, 207, 8858, 5203.0, 8022.9, 8383.15, 8857.26, 2.6815402767349568, 10.246940530140511, 1.3381514466909792], "isController": false}, {"data": ["POST login admin-0", 1767, 0, 0.0, 2692.662705149968, 54, 5031, 2825.0, 3387.2, 3772.3999999999955, 4607.119999999999, 14.526829829739306, 8.148749583802626, 3.552626744946028], "isController": false}, {"data": [" POST login admin", 100, 0, 0.0, 4504.9800000000005, 208, 8864, 5250.5, 8071.200000000001, 8400.249999999998, 8862.189999999999, 2.684131415074082, 10.256842018735238, 1.3394444854520078], "isController": false}, {"data": ["POST login admin", 1772, 5, 0.28216704288939054, 5396.446388261849, 60, 30024, 5627.5, 6408.4000000000015, 7730.35, 8560.54, 12.560338533729329, 24.691943155519247, 6.309332060848885], "isController": false}, {"data": ["GET dashboard", 2690, 1, 0.03717472118959108, 2761.197397769508, 4, 30004, 2789.0, 3229.9, 3511.0, 4386.27, 19.236270022883296, 62.66376137460669, 6.4597821617562925], "isController": false}, {"data": [" POST login admin-0", 100, 0, 0.0, 2248.99, 202, 4953, 2630.0, 4411.1, 4536.7, 4952.469999999999, 2.8962001853568116, 1.6319409247567191, 0.6872818799235404], "isController": false}, {"data": [" POST login admin-1", 100, 0, 0.0, 2255.73, 5, 4758, 2611.0, 4165.5, 4348.049999999999, 4757.68, 2.700440171747995, 8.797527747022764, 0.7067558261996706], "isController": false}, {"data": ["POST sewa-0", 1575, 0, 0.0, 2715.7041269841297, 11, 4889, 2795.0, 3260.8000000000006, 3526.599999999994, 4388.2, 13.07650794968658, 8.747168702519822, 5.184631081614015], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["Non HTTP response code: java.net.SocketException/Non HTTP response message: Connection reset", 14, 100.0, 0.08777979810646436], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 15949, 14, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Connection reset", 14, "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": ["GET riwayat", 2621, 1, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Connection reset", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["POST sewa", 1582, 7, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Connection reset", 7, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["POST login admin", 1772, 5, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Connection reset", 5, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["GET dashboard", 2690, 1, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Connection reset", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
