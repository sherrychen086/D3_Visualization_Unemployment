import pandas as pd
import json
import numpy as np

def process_education_data():
    # 读取三个教育程度的数据文件
    files = {
        'basic': 'basic edu.xls',
        'intermediate': 'intermediate edu.xls', 
        'advanced': 'advanced edu.xls'
    }
    
    all_data = {}
    
    for education_level, filename in files.items():
        # 读取Excel文件，跳过前面的元数据行
        df = pd.read_excel(filename, skiprows=2)
        
        # 正确设置列名
        df.columns = df.iloc[0]
        df = df.drop(df.index[0])
        
        # 获取国家名称和代码
        country_name_col = df.columns[0]
        country_code_col = df.columns[1]
        
        # 获取年份列（数字列）
        year_columns = []
        for col in df.columns[4:]:  # 跳过前4列（国家名称、代码、指标名称、指标代码）
            try:
                year = float(col)
                if not np.isnan(year) and 1960 <= year <= 2030:
                    year_columns.append(col)
            except:
                continue
        
        # 处理数据
        for idx, row in df.iterrows():
            country_name = row[country_name_col]
            country_code = row[country_code_col]
            
            # 跳过无效的国家名称
            if pd.isna(country_name) or str(country_name).strip() == '':
                continue
                
            # 初始化国家数据
            if country_name not in all_data:
                all_data[country_name] = {
                    'country_code': country_code,
                    'data': []
                }
            
            # 添加年份数据
            for year_col in year_columns:
                unemployment_rate = row[year_col]
                if not pd.isna(unemployment_rate):
                    # 检查是否已有该年份的数据
                    year_data = None
                    for item in all_data[country_name]['data']:
                        if item['year'] == int(float(year_col)):
                            year_data = item
                            break
                    
                    if year_data is None:
                        year_data = {'year': int(float(year_col))}
                        all_data[country_name]['data'].append(year_data)
                    
                    year_data[education_level] = float(unemployment_rate)
        
        print(f"Processed {education_level} education data: {len(df)} countries")
    
    # 清理数据：只保留至少有一个完整数据点的国家
    cleaned_data = {}
    for country, data in all_data.items():
        # 过滤掉空的年份数据
        valid_years = []
        for year_data in data['data']:
            if any(key in year_data for key in ['basic', 'intermediate', 'advanced']):
                valid_years.append(year_data)
        
        if valid_years:
            # 按年份排序
            valid_years.sort(key=lambda x: x['year'])
            cleaned_data[country] = {
                'country_code': data['country_code'],
                'data': valid_years
            }
    
    # 保存为JSON文件
    with open('education_unemployment_data.json', 'w', encoding='utf-8') as f:
        json.dump(cleaned_data, f, indent=2, ensure_ascii=False)
    
    print(f"Processed data for {len(cleaned_data)} countries")
    
    # 显示一些示例数据
    sample_countries = list(cleaned_data.keys())[:3]
    for country in sample_countries:
        print(f"\n{country} sample data:")
        for year_data in cleaned_data[country]['data'][:3]:
            print(f"  {year_data}")
    
    return cleaned_data

if __name__ == "__main__":
    data = process_education_data()