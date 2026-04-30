import json
import numpy as np
from collections import defaultdict

# 读取数据
with open('education_unemployment_data.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

# 按年份收集数据
yearly_data = defaultdict(lambda: {'basic': [], 'intermediate': [], 'advanced': []})

for country, country_data in data.items():
    for point in country_data['data']:
        year = point['year']
        if 'basic' in point and point['basic'] is not None:
            yearly_data[year]['basic'].append(point['basic'])
        if 'intermediate' in point and point['intermediate'] is not None:
            yearly_data[year]['intermediate'].append(point['intermediate'])
        if 'advanced' in point and point['advanced'] is not None:
            yearly_data[year]['advanced'].append(point['advanced'])

# 计算每年的平均值并显示统计信息
print("全球失业率趋势分析 (按教育程度)")
print("=" * 60)

# 选择几个关键年份进行分析
key_years = [2000, 2005, 2010, 2015, 2020]
existing_years = sorted([year for year in yearly_data.keys() if year in key_years])

for year in existing_years:
    print(f"\n{year}年:")
    print("-" * 30)
    
    for edu_type in ['basic', 'intermediate', 'advanced']:
        values = yearly_data[year][edu_type]
        if values:
            avg = sum(values) / len(values)
            print(f"{edu_type:12}: {avg:6.2f}% (基于{len(values):3d}个国家)")
        else:
            print(f"{edu_type:12}: 无数据")

# 检查2005年前后的数据变化
print("\n\n2005年前后数据分析:")
print("=" * 40)

for year in range(2003, 2008):
    if year in yearly_data:
        print(f"\n{year}年各教育程度数据来源国家数:")
        for edu_type in ['basic', 'intermediate', 'advanced']:
            count = len(yearly_data[year][edu_type])
            if count > 0:
                avg = sum(yearly_data[year][edu_type]) / count
                print(f"  {edu_type}: {count}个国家, 平均: {avg:.2f}%")
            else:
                print(f"  {edu_type}: 0个国家")

# 分析数据覆盖趋势
print("\n\n数据覆盖趋势:")
print("=" * 30)
years = sorted(yearly_data.keys())
print("年份   基础教育  中等教育  高等教育")
print("-" * 35)
for year in years[:20]:  # 显示前20年
    basic_count = len(yearly_data[year]['basic'])
    inter_count = len(yearly_data[year]['intermediate'])
    adv_count = len(yearly_data[year]['advanced'])
    print(f"{year}   {basic_count:6d}    {inter_count:6d}    {adv_count:6d}")

print(f"\n数据范围: {min(years)} - {max(years)}")
print(f"总年份数: {len(years)}")