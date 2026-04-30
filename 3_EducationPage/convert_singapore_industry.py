import json
import sys
import os

try:
    import pandas as pd
except ImportError:
    print('pandas is required. Please install it in your environment (pip install pandas openpyxl)')
    sys.exit(1)

INPUT_XLSX = 'Singapore industry.xlsx'
OUTPUT_JSON = 'singapore_industry.json'

def main():
    if not os.path.exists(INPUT_XLSX):
        print(f"Input file '{INPUT_XLSX}' not found in current directory.")
        return

    # Read first sheet
    df = pd.read_excel(INPUT_XLSX, sheet_name=0)
    
    print(f"Original shape: {df.shape}")
    print(f"Columns: {df.columns.tolist()}")
    
    # The data structure is:
    # Row 0: Title/header info
    # Row 1: Industry names in col 0, years in other columns
    # Rows 2+: Industry data
    
    # Skip first row (title), use row 1 as header
    df = df.iloc[1:].reset_index(drop=True)
    
    # First column is industry name, other columns are years
    industry_col = df.iloc[0, 0]  # Should be "Industry ( SSIC 2020 )"
    
    # Extract years from row 0 (header row after skipping title)
    years = []
    year_cols = []
    for i in range(1, len(df.columns)):
        val = df.iloc[0, i]
        if pd.notna(val):
            try:
                year = int(float(val))
                years.append(year)
                year_cols.append(i)
            except:
                pass
    
    print(f"Found years: {years}")
    
    # Get industry data from rows 1 onwards
    industries = []
    records_by_year = {year: {} for year in years}
    
    for row_idx in range(1, len(df)):
        industry_name = df.iloc[row_idx, 0]
        if pd.isna(industry_name) or str(industry_name).strip() == '':
            continue
            
        industry_name = str(industry_name).strip()
        industries.append(industry_name)
        
        # Get unemployment rates for each year
        for i, col_idx in enumerate(year_cols):
            year = years[i]
            val = df.iloc[row_idx, col_idx]
            try:
                if pd.notna(val):
                    rate = float(val)
                    records_by_year[year][industry_name] = rate
                else:
                    records_by_year[year][industry_name] = None
            except:
                records_by_year[year][industry_name] = None
    
    # Convert to array format
    records = []
    for year in sorted(years):
        rec = {'year': year}
        for industry in industries:
            rec[industry] = records_by_year[year].get(industry, None)
        records.append(rec)
    
    # Filter to last 10 years if we have more
    if len(records) > 10:
        records = records[-10:]
        years = [r['year'] for r in records]
    
    out = {
        'years': years,
        'industries': industries,
        'data': records
    }

    with open(OUTPUT_JSON, 'w', encoding='utf-8') as f:
        json.dump(out, f, indent=2, ensure_ascii=False)

    print(f"Wrote {OUTPUT_JSON} with {len(records)} year records and {len(industries)} industries.")
    print(f"Year range: {min(years)} - {max(years)}")
    print(f"Industries: {industries[:5]}..." if len(industries) > 5 else f"Industries: {industries}")

if __name__ == '__main__':
    main()
