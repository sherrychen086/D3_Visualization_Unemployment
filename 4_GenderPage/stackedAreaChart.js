var margin = { top: 40, right: 100, bottom: 40, left: 60 };
var width = 600 - margin.left - margin.right;
var height = 400 - margin.top - margin.bottom;

var container = d3.select("#stackedAreaChart").node();
var fullWidth = container.getBoundingClientRect().width;

var margin3 = { top: 80, right: 20, bottom: 50, left: 70 },
    width3 = fullWidth - margin3.left - margin3.right,
    height3 = 400 - margin3.top - margin3.bottom;

var svg3 = d3.select("#stackedAreaChart")
    .append("svg")
        .attr("width", width3 + margin3.left + margin3.right)
        .attr("height", height3 + margin3.top + margin3.bottom)
    .append("g")
        .attr("transform", "translate(" + margin3.left + "," + margin3.top + ")");

d3.csv("StackedAreaChartData.csv").then(function(data) {

    data.forEach(function(d) {
    d.Year = +d.Year;
    d.Value = +d.Value;
    });

    const durations = ["<6 months", "6-12 months", ">12 months"];
    const countries = Array.from(new Set(data.map(d => d.Country)));
    const genders = Array.from(new Set(data.map(d => d.Gender)));

    d3.select("#countrySelectButton2")
        .selectAll('myOptions')
        .data(countries)
        .enter()
        .append("option")
        .text(function(d) { return d; })
        .attr("value", function(d) { return d; });

    d3.select("#genderSelectButtonArea")
        .selectAll('myOptions')
        .data(genders)
        .enter()
        .append("option")
        .text(function(d) { return d; })
        .attr("value", function(d) { return d; });

    var x = d3.scaleLinear()
        .domain(d3.extent(data, function(d) { return d.Year; }))
        .range([0, width3]);

    svg3.append("g")
        .attr("transform", "translate(0," + height3 + ")")
        .call(d3.axisBottom(x).ticks(5).tickFormat(d3.format("d")));

    svg3.append("text")
        .attr("x", width3/2)
        .attr("y", height3 + margin3.bottom - 5)
        .attr("text-anchor", "middle")
        .attr("stroke", "black")
        .text("Year");

    var stackedMax = d3.rollups(data,
        function(v) { return d3.sum(v, function(d) { return +d.Value; }); },
        function(d) { return d.Country + "-" + d.Year; }
    );

    // var y = d3.scaleLinear()
    //     .domain([0, d3.max(stackedMax, function(d) { return d[1]; }) * 1.05])
    //     .range([height, 0]);

    // svg3.append("g")
    //     .call(d3.axisLeft(y).ticks(5));
    
    svg3.append("text")
        .attr("transform", "rotate(-90)")
        .attr("y", -margin3.left + 10)
        .attr("x", -height3/2)
        .attr("text-anchor", "middle")
        .attr("stroke", "black")
        .text("Number of Unemployed Youth (Thousands)");

    var colors = d3.scaleOrdinal()
        .domain(durations)
        .range(["#AEDFF7", "#4C9BE8", "#2E5A9E"]);


    // Tooltip setup
    var tooltip = d3.select("body")
        .append("div")
        .attr("class", "tooltip")
        .style("position", "absolute")
        .style("background", "#fff")
        .style("padding", "8px 12px")
        .style("border", "1px solid #ccc")
        .style("border-radius", "5px")
        .style("box-shadow", "0px 2px 6px rgba(0,0,0,0.15)")
        .style("font-family", "Segoe UI, sans-serif")
        .style("font-size", "13px")
        .style("pointer-events", "none")
        .style("opacity", 0);
    function drawChart(country, gender) {
        const countryData = data.filter(d => d.Country === country && durations.includes(d.Duration));

        const genderMaxYs = d3.groups(countryData, d => d.Gender).map(([g, values]) => {
            const wide = d3.groups(values, d => d.Year)
                .map(([year, entries]) => {
                    const row = { Year: +year };
                    durations.forEach(dur => {
                        const found = entries.find(v => v.Duration === dur);
                        row[dur] = found ? found.Value : 0;
                    });
                    return row;
                });

            return d3.max(wide, d => durations.reduce((sum, dur) => sum + d[dur], 0));
        });

        const maxY = d3.max(genderMaxYs);

        const filtered = countryData.filter(d => d.Gender === gender);

        const wideData = d3.groups(filtered, d => d.Year)
            .map(([year, entries]) => {
                const row = { Year: +year };
                durations.forEach(dur => {
                    const found = entries.find(v => v.Duration === dur);
                    row[dur] = found ? found.Value : 0;
                });
                return row;
            }).sort((a, b) => a.Year - b.Year);

        const y = d3.scaleLinear()
            .domain([0, maxY * 1.1])
            .range([height3, 0]);

        svg3.selectAll(".y-axis").remove();
        svg3.append("g")
            .attr("class", "y-axis")
            .transition()
            .duration(1000)
            .call(d3.axisLeft(y).ticks(5));

        svg3.selectAll(".tick text")
            .style("font-size", "13px")
            .style("font-family", "Segoe UI, sans-serif");

        svg3.selectAll(".domain, .tick line")
            .attr("stroke", "#000000ff")
            .attr("stroke-width", 0.8);

        svg3.selectAll(".grid").remove();
        svg3.append("g")
            .attr("class", "grid")
            .call(d3.axisLeft(y)
                .tickSize(-width3)
                .tickFormat(""))
            .selectAll("line")
            .attr("stroke", "#31313166")
            .attr("stroke-dasharray", "3,3")
            .attr("opacity", 0.4);

        svg3.append("g")
            .attr("class", "grid")
            .attr("transform", "translate(0," + (height3) + ")")
            .call(d3.axisBottom(x).tickSize(-height3).tickFormat(""))
            .selectAll("line")
            .attr("stroke", "#8a8a8a23")
            .attr("stroke-dasharray", "3,3")
            .attr("opacity", 0);
            

        const stack = d3.stack().keys(durations);
        const series = stack(wideData);

        const area = d3.area()
            .x(d => x(d.data.Year))
            .y0(d => y(d[0]))
            .y1(d => y(d[1]));

        svg3.selectAll(".area").remove();

        var areas = svg3.selectAll(".area")
            .data(series, d => d.key);  

        areas.enter()
            .append("path")
            .attr("class", "area")
            .attr("fill", d => colors(d.key))
            .attr("d", d3.area()
            .x(d => x(d.data.Year))
            .y0(height3)
            .y1(height3)) 
            .on("mouseover", function(event, d) {
                d3.select(this)
                .attr("opacity", 0.85);
                tooltip.transition().duration(150).style("opacity", 1);
                tooltip.html(`
                    <b style="color:${colors(d.key)};">${d.key}</b><br>
                    Duration Category<br>
                    Country: <b>${country}</b><br>
                    Gender: <b>${gender}</b>
                `)
                .style("left", (event.pageX + 12) + "px")
                .style("top", (event.pageY - 35) + "px");
            })
            .on("mousemove", function(event) {
                tooltip
                .style("left", (event.pageX + 12) + "px")
                .style("top", (event.pageY - 35) + "px");
            })
            .on("mouseout", function() {
                d3.select(this).attr("opacity", 1);
                tooltip.transition().duration(200).style("opacity", 0);
            })
            .transition()
            .duration(1000)
            .ease(d3.easeCubicOut)
            .attr("d", area);
            

        areas.exit().remove();
    }

  d3.select("#countrySelectButton2").on("change", function () {
    const country = d3.select(this).property("value");
    const gender = d3.select("#genderSelectButtonArea").property("value");
    drawChart(country, gender);
  });

  d3.select("#genderSelectButtonArea").on("change", function () {
    const gender = d3.select(this).property("value");
    const country = d3.select("#countrySelectButton2").property("value");
    drawChart(country, gender);
  });

  drawChart(countries[0], genders[0]);



var legendItemWidth = 150;
var legendY = -35;

var totalLegendWidth = durations.length * legendItemWidth;
var legendStartX = (width3 - totalLegendWidth) / 2;

var legend = svg3.selectAll(".legend")
  .data(durations)
  .enter()
  .append("g")
  .attr("class", "legend")
  .attr("transform", function(d, i) {
      return "translate(" + (legendStartX + i * legendItemWidth) + "," + legendY + ")";
  });

legend.append("rect")
  .attr("width", 18)
  .attr("height", 18)
  .style("fill", function(d) { return colors(d); });

legend.append("text")
  .attr("x", 25)
  .attr("y", 9)
  .attr("dy", ".35em")
  .text(function(d) { return d; });

});