import json

# 读取数据
with open('education_unemployment_data.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

# 检查2005年的异常数据
print("2005年基础教育失业率数据检查:")
print("=" * 50)

basic_2005 = []
for country, country_data in data.items():
    for point in country_data['data']:
        if point['year'] == 2005 and 'basic' in point and point['basic'] is not None:
            basic_2005.append((country, point['basic']))

# 按失业率排序
basic_2005.sort(key=lambda x: x[1], reverse=True)

print(f"2005年基础教育失业率数据 (共{len(basic_2005)}个国家):")
print("国家                          失业率")
print("-" * 45)

# 显示前20个最高的
for i, (country, rate) in enumerate(basic_2005[:20]):
    print(f"{country:<25} {rate:8.2f}%")

print("\n异常值分析:")
print("-" * 30)
high_values = [rate for _, rate in basic_2005 if rate > 50]
print(f"失业率 > 50% 的国家数: {len(high_values)}")

very_high_values = [rate for _, rate in basic_2005 if rate > 80]
print(f"失业率 > 80% 的国家数: {len(very_high_values)}")

if very_high_values:
    print(f"最高失业率: {max(very_high_values):.2f}%")
    extreme_countries = [(country, rate) for country, rate in basic_2005 if rate > 80]
    print("极端值国家:")
    for country, rate in extreme_countries:
        print(f"  {country}: {rate:.2f}%")

# 计算去除异常值后的平均值
normal_values = [rate for _, rate in basic_2005 if rate <= 50]  # 假设50%以下是正常的
if normal_values:
    normal_avg = sum(normal_values) / len(normal_values)
    print(f"\n去除异常值(>50%)后的平均失业率: {normal_avg:.2f}%")
    print(f"正常值国家数: {len(normal_values)}")
    
# 计算统计信息
all_rates = [rate for _, rate in basic_2005]
print(f"\n统计信息:")
print(f"平均值: {sum(all_rates)/len(all_rates):.2f}%")
print(f"中位数: {sorted(all_rates)[len(all_rates)//2]:.2f}%")
print(f"最小值: {min(all_rates):.2f}%")
print(f"最大值: {max(all_rates):.2f}%")