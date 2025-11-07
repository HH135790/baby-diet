const express = require('express');
const cors = require('cors');
const axios = require('axios');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件配置
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '.'))); // 静态文件服务

// 配置DeepSeek API（这里使用模拟数据，实际使用时需要设置真实的API Key）
const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY || 'sk-6592acef134a431d88de832c45825ebc';
const DEEPSEEK_API_URL = 'https://api.deepseek.com/v1/chat/completions';

// 调用DeepSeek API的函数
async function callDeepSeekAPI(prompt) {
    try {
        const response = await axios.post(
            DEEPSEEK_API_URL,
            {
                model: "deepseek-chat",
                messages: [
                    {
                        role: "system",
                        content: "你是一位专业的婴幼儿营养学专家，精通各年龄段宝宝的饮食需求和营养搭配。请根据提供的宝宝信息，给出科学、合理、全面的饮食推荐方案。"
                    },
                    {
                        role: "user",
                        content: prompt
                    }
                ],
                temperature: 0.7,
                max_tokens: 1500
            },
            {
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${DEEPSEEK_API_KEY}`
                }
            }
        );
        
        return response.data.choices[0].message.content;
    } catch (error) {
        console.error('DeepSeek API调用失败:', error.response ? error.response.data : error.message);
        // 返回模拟数据，以便在没有真实API的情况下也能演示
        return generateMockResponse();
    }
}

// 生成模拟响应数据
function generateMockResponse() {
    return `# 宝宝饮食推荐方案

## 饮食原则

**根据宝宝的基本信息，我们建议遵循以下饮食原则：**

- 采用循序渐进的方式添加辅食
- 确保食物多样化，提供全面营养
- 注意食物的质地要适合宝宝的咀嚼和吞咽能力
- 避免添加盐、糖等调味料
- 密切观察宝宝的食物反应，尤其是初次尝试的食物

## 每日饮食建议

### 主食类
- 米粉/粥：2-3次/天，每次适量
- 软面条：1次/天，可搭配蔬菜泥
- 面包/馒头：适量，作为手指食物

### 蔬菜水果类
- 蔬菜泥：胡萝卜、南瓜、西兰花等，2次/天
- 水果泥：苹果、香蕉、梨等，1-2次/天
- 注意：初次添加时每次只尝试一种，观察3-5天

### 蛋白质类
- 蛋黄：从1/4开始，逐渐增加
- 肉泥：鸡肉、猪肉等，适量添加
- 鱼类：选择刺少的品种，如三文鱼

## 喂养技巧

- 保持规律的喂养时间
- 创造愉快的进餐环境
- 鼓励宝宝自主进食，培养良好习惯
- 耐心引导，不强迫进食

## 注意事项

- 确保食物新鲜卫生
- 制作辅食时彻底煮熟
- 避免给宝宝食用容易引起窒息的食物
- 如发现过敏症状，立即停止并咨询医生

## 营养小贴士

这个阶段的宝宝正处于快速发育时期，需要充足的蛋白质、钙、铁、锌等营养素。建议定期监测宝宝的生长发育情况，如有特殊需求，请咨询专业营养师或医生。`;
}

// 生成提示词
function generatePrompt(babyData) {
    let prompt = `请根据以下宝宝的信息，提供科学合理的饮食推荐方案：

- 年龄：${babyData.age}个月
- 体重：${babyData.weight}公斤
- 性别：${babyData.gender}
- 健康状况：${babyData.health}

`;
    
    if (babyData.allergies) {
        prompt += `- 过敏食物：${babyData.allergies}\n`;
    }
    
    if (babyData.notes) {
        prompt += `- 注意事项：${babyData.notes}\n`;
    }
    
    prompt += `\n请提供详细的饮食建议，包括但不限于：
1. 适合该年龄段的食物种类和数量
2. 每日饮食安排和餐次建议
3. 食物的制作方法和注意事项
4. 可能存在的营养问题及解决方案
5. 针对特殊情况（如过敏）的饮食调整

请以清晰的结构和友好的语言回答，便于家长理解和执行。`;
    
    return prompt;
}

// API路由
app.post('/api/recommend', async (req, res) => {
    try {
        const babyData = req.body;
        
        // 验证必要的数据
        if (!babyData.age || !babyData.weight || !babyData.gender || !babyData.health) {
            return res.status(400).json({ error: '缺少必要的宝宝信息' });
        }
        
        // 生成提示词
        const prompt = generatePrompt(babyData);
        
        // 调用DeepSeek API或获取模拟数据
        const recommendation = await callDeepSeekAPI(prompt);
        
        // 返回结果
        res.json({ success: true, recommendation });
    } catch (error) {
        console.error('处理请求时出错:', error);
        res.status(500).json({ error: '服务器内部错误' });
    }
});

// 根路径返回HTML文件
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// 启动服务器
app.listen(PORT, () => {
    console.log(`服务器运行在 http://localhost:${PORT}`);
    console.log(`请在浏览器中访问 http://localhost:${PORT}`);
});