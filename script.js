class WatermarkRemover {
    constructor() {
        // 密码验证相关
        this.loginContainer = document.getElementById('loginContainer');
        this.mainApp = document.getElementById('mainApp');
        this.passwordInput = document.getElementById('passwordInput');
        this.loginBtn = document.getElementById('loginBtn');
        
        // 标签页相关
        this.tabs = document.querySelectorAll('.tab');
        this.tabContents = document.querySelectorAll('.tab-content');
        
        // 视频解析相关
        this.linkInput = document.getElementById('linkInput');
        this.extractBtn = document.getElementById('extractBtn');
        this.extractedLink = document.getElementById('extractedLink');
        this.linkDisplay = document.getElementById('linkDisplay');
        this.parseBtn = document.getElementById('parseBtn');
        this.videoResult = document.getElementById('videoResult');
        this.videoTitle = document.getElementById('videoTitle');
        this.videoCover = document.getElementById('videoCover');
        this.downloadVideoBtn = document.getElementById('downloadVideoBtn');
        this.downloadCoverBtn = document.getElementById('downloadCoverBtn');
        this.downloadAllBtn = document.getElementById('downloadAllBtn');
        this.newVideoBtn = document.getElementById('newVideoBtn');
        
        // 视频预览相关
        this.videoPlayer = document.getElementById('videoPlayer');
        this.videoTabs = document.querySelectorAll('.video-tab');
        this.previewPanels = document.querySelectorAll('.preview-panel');
        this.testPlayBtn = document.getElementById('testPlayBtn');
        this.fullscreenBtn = document.getElementById('fullscreenBtn');
        this.videoUrlDisplay = document.getElementById('videoUrlDisplay');
        this.coverUrlDisplay = document.getElementById('coverUrlDisplay');
        this.videoType = document.getElementById('videoType');
        this.videoStatus = document.getElementById('videoStatus');
        this.videoLoading = document.getElementById('videoLoading');
        this.coverLoading = document.getElementById('coverLoading');
        
        // 图片去水印相关
        this.uploadArea = document.getElementById('uploadArea');
        this.imageInput = document.getElementById('imageInput');
        this.originalImage = document.getElementById('originalImage');
        this.previewContainer = document.getElementById('previewContainer');
        this.resultContainer = document.getElementById('resultContainer');
        this.processBtn = document.getElementById('processBtn');
        this.clearBtn = document.getElementById('clearBtn');
        this.downloadBtn = document.getElementById('downloadBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.loading = document.getElementById('loading');
        this.canvas = document.getElementById('canvas');
        this.ctx = this.canvas.getContext('2d');
        this.originalImageData = null;
        
        // 处理信息相关
        this.processingInfo = document.getElementById('processingInfo');
        this.originalSize = document.getElementById('originalSize');
        this.processedSize = document.getElementById('processedSize');
        this.watermarkAreas = document.getElementById('watermarkAreas');
        
        // 水印统计
        this.watermarkPixelCount = 0;
        
        // 当前解析的数据
        this.currentVideoData = null;
        
        this.initEventListeners();
    }

    initEventListeners() {
        // 密码验证
        this.loginBtn.addEventListener('click', () => {
            this.verifyPassword();
        });

        this.passwordInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.verifyPassword();
            }
        });

        // 标签页切换
        this.tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                this.switchTab(tab.dataset.tab);
            });
        });

        // 视频解析功能
        this.extractBtn.addEventListener('click', () => {
            this.extractLink();
        });

        this.parseBtn.addEventListener('click', () => {
            this.parseVideo();
        });

        this.downloadVideoBtn.addEventListener('click', () => {
            this.downloadVideo();
        });

        this.downloadCoverBtn.addEventListener('click', () => {
            this.downloadCover();
        });

        this.newVideoBtn.addEventListener('click', () => {
            this.resetVideoParser();
        });

        // 视频预览功能
        this.videoTabs.forEach(tab => {
            tab.addEventListener('click', () => {
                this.switchVideoTab(tab.dataset.tab);
            });
        });

        this.testPlayBtn.addEventListener('click', () => {
            this.testPlayVideo();
        });

        this.fullscreenBtn.addEventListener('click', () => {
            this.toggleFullscreen();
        });

        this.downloadAllBtn.addEventListener('click', () => {
            this.downloadAll();
        });

        // 图片去水印功能
        this.uploadArea.addEventListener('click', () => {
            this.imageInput.click();
        });

        this.uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            this.uploadArea.style.borderColor = 'rgba(255,255,255,0.8)';
            this.uploadArea.style.background = 'rgba(255,255,255,0.3)';
        });

        this.uploadArea.addEventListener('dragleave', (e) => {
            e.preventDefault();
            this.uploadArea.style.borderColor = 'rgba(255,255,255,0.5)';
            this.uploadArea.style.background = 'rgba(255,255,255,0.1)';
        });

        this.uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            this.uploadArea.style.borderColor = 'rgba(255,255,255,0.5)';
            this.uploadArea.style.background = 'rgba(255,255,255,0.1)';
            
            const files = e.dataTransfer.files;
            if (files.length > 0 && files[0].type.startsWith('image/')) {
                this.handleImageUpload(files[0]);
            }
        });

        this.imageInput.addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                this.handleImageUpload(e.target.files[0]);
            }
        });

        this.processBtn.addEventListener('click', () => {
            this.processImage();
        });

        this.clearBtn.addEventListener('click', () => {
            this.resetToUpload();
        });

        this.downloadBtn.addEventListener('click', () => {
            this.downloadImage();
        });

        this.resetBtn.addEventListener('click', () => {
            this.resetToUpload();
        });
    }

    // 密码验证
    verifyPassword() {
        const password = this.passwordInput.value;
        if (password === '123456') {
            this.loginContainer.style.display = 'none';
            this.mainApp.style.display = 'block';
        } else {
            this.passwordInput.style.borderColor = '#e74c3c';
            this.passwordInput.placeholder = '密码错误，请重试';
            this.passwordInput.value = '';
            setTimeout(() => {
                this.passwordInput.style.borderColor = '#ddd';
                this.passwordInput.placeholder = '请输入密码';
            }, 2000);
        }
    }

    // 标签页切换
    switchTab(tabName) {
        this.tabs.forEach(tab => {
            tab.classList.remove('active');
            if (tab.dataset.tab === tabName) {
                tab.classList.add('active');
            }
        });

        this.tabContents.forEach(content => {
            content.classList.remove('active');
            if (content.id === tabName + 'Tab') {
                content.classList.add('active');
            }
        });
    }

    // 链接提取
    extractLink() {
        const text = this.linkInput.value;
        const urlRegex = /https?:\/\/[^\s]+/g;
        const urls = text.match(urlRegex);
        
        if (urls && urls.length > 0) {
            const extractedUrl = urls[0];
            this.linkDisplay.textContent = extractedUrl;
            this.extractedLink.style.display = 'block';
            this.videoResult.style.display = 'none';
        } else {
            alert('未找到有效的链接，请检查输入内容');
        }
    }

    // 视频解析
    async parseVideo() {
        const link = this.linkDisplay.textContent;
        if (!link) {
            alert('请先提取链接');
            return;
        }

        this.showLoading();
        
        try {
            const apiUrl = `https://api.guijianpan.com/waterRemoveDetail/xxmQsyByAk?ak=701e8ca576424a3cb96e40456a5d5cd5&link=${encodeURIComponent(link)}`;
            
            const response = await fetch(apiUrl);
            const data = await response.json();
            
            if (data.code === '10000' && data.content && data.content.success) {
                this.currentVideoData = data.content;
                this.showVideoResult();
            } else {
                alert('解析失败：' + (data.msg || '未知错误'));
            }
        } catch (error) {
            console.error('API调用失败:', error);
            alert('解析失败，请检查网络连接');
        } finally {
            this.hideLoading();
        }
    }

    // 显示视频解析结果
    showVideoResult() {
        if (!this.currentVideoData) {
            console.error('没有视频数据可显示');
            return;
        }

        console.log('显示视频数据:', this.currentVideoData);

        // 显示标题和元信息
        this.videoTitle.textContent = this.currentVideoData.title || '未知标题';
        this.videoType.textContent = this.currentVideoData.type === 'VIDEO' ? '视频' : '图片';
        this.videoStatus.textContent = this.currentVideoData.success ? '解析成功' : '解析失败';
        
        // 清除之前的错误信息
        const existingError = document.querySelector('.video-error');
        if (existingError) {
            existingError.remove();
        }
        
        // 设置视频源
        const videoUrl = this.currentVideoData.url;
        console.log('视频URL:', videoUrl);
        
        if (videoUrl) {
            this.videoLoading.style.display = 'block';
            this.videoPlayer.style.display = 'block';
            
            // 设置视频源
            this.videoPlayer.src = videoUrl;
            
            // 添加事件监听器
            this.videoPlayer.onloadeddata = () => {
                console.log('视频加载成功');
                this.videoLoading.style.display = 'none';
            };
            
            this.videoPlayer.onerror = () => {
                console.error('视频加载失败:', videoUrl);
                this.videoLoading.style.display = 'none';
                this.videoPlayer.style.display = 'none';
                const videoPreview = document.getElementById('videoPreview');
                if (!videoPreview.querySelector('.video-error')) {
                    videoPreview.innerHTML += '<div class="video-error">视频加载失败，可能是链接无效或格式不支持<br>错误链接：' + videoUrl + '</div>';
                }
            };
            
            this.videoPlayer.load();
        } else {
            console.log('没有视频URL');
            this.videoPlayer.style.display = 'none';
            this.videoLoading.style.display = 'none';
            const videoPreview = document.getElementById('videoPreview');
            if (!videoPreview.querySelector('.video-error')) {
                videoPreview.innerHTML += '<div class="video-error">没有可用的视频链接</div>';
            }
        }
        
        // 设置封面
        const coverUrl = this.currentVideoData.cover;
        console.log('封面URL:', coverUrl);
        
        if (coverUrl) {
            this.coverLoading.style.display = 'block';
            this.videoCover.style.display = 'block';
            
            this.videoCover.onload = () => {
                console.log('封面加载成功');
                this.coverLoading.style.display = 'none';
            };
            
            this.videoCover.onerror = () => {
                console.error('封面加载失败:', coverUrl);
                this.coverLoading.style.display = 'none';
                this.videoCover.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDMwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIzMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjRjVGNUY1Ii8+CjxwYXRoIGQ9Ik0xMjUgNzVIMTc1VjEyNUgxMjVWNzVaTTE0My43NSA5My43NUwxMzcuNSA4Ny41VjExMkgxNzVWMTA3LjVMMTYyLjUgOTVMMTQzLjc1IDkzLjc1WiIgZmlsbD0iIzlDOTlDOSIvPgo8L3N2Zz4K';
            };
            
            this.videoCover.src = coverUrl;
            this.videoCover.alt = this.currentVideoData.title || '视频封面';
        } else {
            console.log('没有封面URL');
            this.videoCover.style.display = 'none';
            this.coverLoading.style.display = 'none';
        }
        
        // 显示URL信息
        this.videoUrlDisplay.textContent = videoUrl || '无视频链接';
        this.coverUrlDisplay.textContent = coverUrl || '无封面链接';
        
        // 显示结果界面
        this.extractedLink.style.display = 'none';
        this.videoResult.style.display = 'block';
        
        // 重置到视频预览标签
        this.switchVideoTab('video-preview');
    }

    // 下载视频
    downloadVideo() {
        if (!this.currentVideoData || !this.currentVideoData.url) {
            alert('视频链接不可用');
            return;
        }

        const link = document.createElement('a');
        link.href = this.currentVideoData.url;
        link.download = 'video_' + Date.now() + '.mp4';
        link.target = '_blank';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    // 下载封面
    downloadCover() {
        if (!this.currentVideoData || !this.currentVideoData.cover) {
            alert('封面链接不可用');
            return;
        }

        const link = document.createElement('a');
        link.href = this.currentVideoData.cover;
        link.download = 'cover_' + Date.now() + '.jpg';
        link.target = '_blank';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    // 重置视频解析器
    resetVideoParser() {
        this.linkInput.value = '';
        this.extractedLink.style.display = 'none';
        this.videoResult.style.display = 'none';
        this.currentVideoData = null;
        
        // 停止视频播放并清理
        if (this.videoPlayer) {
            this.videoPlayer.pause();
            this.videoPlayer.currentTime = 0;
            this.videoPlayer.src = '';
            this.videoPlayer.style.display = 'block';
        }
        
        // 清理封面
        if (this.videoCover) {
            this.videoCover.src = '';
            this.videoCover.style.display = 'block';
        }
        
        // 隐藏加载状态
        if (this.videoLoading) {
            this.videoLoading.style.display = 'none';
        }
        if (this.coverLoading) {
            this.coverLoading.style.display = 'none';
        }
        
        // 清除错误信息
        const existingError = document.querySelector('.video-error');
        if (existingError) {
            existingError.remove();
        }
    }

    // 切换视频预览标签
    switchVideoTab(tabName) {
        this.videoTabs.forEach(tab => {
            tab.classList.remove('active');
            if (tab.dataset.tab === tabName) {
                tab.classList.add('active');
            }
        });

        this.previewPanels.forEach(panel => {
            panel.classList.remove('active');
            if (panel.id === tabName) {
                panel.classList.add('active');
            }
        });
    }

    // 测试播放视频
    testPlayVideo() {
        if (!this.currentVideoData || !this.currentVideoData.url) {
            alert('视频链接不可用');
            return;
        }

        // 切换到视频预览标签
        this.switchVideoTab('video-preview');
        
        // 播放视频
        this.videoPlayer.play().catch(error => {
            console.error('视频播放失败:', error);
            alert('视频播放失败，请检查链接是否有效');
        });
    }

    // 全屏预览
    toggleFullscreen() {
        const activePanel = document.querySelector('.preview-panel.active');
        const mediaElement = activePanel.querySelector('video, img');
        
        if (!mediaElement) return;

        if (!document.fullscreenElement) {
            mediaElement.requestFullscreen().catch(error => {
                console.error('全屏失败:', error);
            });
        } else {
            document.exitFullscreen();
        }
    }

    // 打包下载（模拟）
    downloadAll() {
        if (!this.currentVideoData) {
            alert('没有可下载的内容');
            return;
        }

        // 先下载视频
        if (this.currentVideoData.url) {
            this.downloadVideo();
        }
        
        // 延迟下载封面
        if (this.currentVideoData.cover) {
            setTimeout(() => {
                this.downloadCover();
            }, 1000);
        }
    }

    handleImageUpload(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            this.originalImage.src = e.target.result;
            this.originalImage.onload = () => {
                this.showPreview();
                this.setupCanvas();
            };
        };
        reader.readAsDataURL(file);
    }

    showPreview() {
        this.uploadArea.style.display = 'none';
        this.previewContainer.style.display = 'block';
        this.resultContainer.style.display = 'none';
    }

    setupCanvas() {
        console.log('设置Canvas:', this.originalImage.naturalWidth, 'x', this.originalImage.naturalHeight);
        this.canvas.width = this.originalImage.naturalWidth;
        this.canvas.height = this.originalImage.naturalHeight;
        this.ctx.drawImage(this.originalImage, 0, 0);
        this.originalImageData = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);
        console.log('Canvas设置完成，原始数据长度:', this.originalImageData.data.length);
    }

    async processImage() {
        this.showLoading();
        
        console.log('开始处理图片...');
        
        try {
            // 确保canvas尺寸正确
            this.canvas.width = this.originalImage.naturalWidth;
            this.canvas.height = this.originalImage.naturalHeight;
            
            // 清空canvas并重新绘制
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
            this.ctx.drawImage(this.originalImage, 0, 0);
            
            console.log('Canvas尺寸:', this.canvas.width, 'x', this.canvas.height);
            
            const imageData = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);
            console.log('获取图像数据，像素数量:', imageData.data.length / 4);
            
            const processedData = this.removeWatermark(imageData);
            console.log('水印处理完成');
            
            this.ctx.putImageData(processedData, 0, 0);
            console.log('处理后的数据已绘制到Canvas');
            
            this.showResult();
            
        } catch (error) {
            console.error('处理图片时出错:', error);
            alert('处理图片时出错: ' + error.message);
        } finally {
            this.hideLoading();
        }
    }

    removeWatermark(imageData) {
        const data = imageData.data;
        const width = imageData.width;
        const height = imageData.height;
        
        const newData = new Uint8ClampedArray(data);
        
        // 重置水印计数
        this.watermarkPixelCount = 0;
        
        console.log('开始水印检测，图像尺寸:', width, 'x', height);
        
        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                const index = (y * width + x) * 4;
                
                const r = data[index];
                const g = data[index + 1];
                const b = data[index + 2];
                const a = data[index + 3];
                
                if (this.isWatermarkPixel(r, g, b, a, x, y, width, height, data)) {
                    const surroundingColors = this.getSurroundingColors(x, y, width, height, data);
                    const avgColor = this.averageColor(surroundingColors);
                    
                    newData[index] = avgColor.r;
                    newData[index + 1] = avgColor.g;
                    newData[index + 2] = avgColor.b;
                    newData[index + 3] = avgColor.a;
                    
                    this.watermarkPixelCount++;
                } else {
                    const newColor = this.enhancePixel(r, g, b, a);
                    newData[index] = newColor.r;
                    newData[index + 1] = newColor.g;
                    newData[index + 2] = newColor.b;
                    newData[index + 3] = newColor.a;
                }
            }
        }
        
        console.log('水印检测完成，检测到水印像素:', this.watermarkPixelCount);
        
        return new ImageData(newData, width, height);
    }

    isWatermarkPixel(r, g, b, a, x, y, width, height, data) {
        const brightness = (r + g + b) / 3;
        
        // 更宽松的水印检测条件
        const hasHighContrast = this.hasHighContrast(x, y, width, height, data);
        
        // 检测白色文字水印（降低阈值）
        const isWhiteText = brightness > 180 && a > 150;
        // 检测黑色文字水印（提高阈值）
        const isBlackText = brightness < 80 && a > 150;
        
        // 检测半透明水印
        const hasSemiTransparency = a < 255 && a > 30;
        
        // 检测彩色水印（通过检测与周围颜色的差异）
        const isColorfulWatermark = this.isColorfulWatermark(r, g, b, x, y, width, height, data);
        
        return (isWhiteText || isBlackText || hasSemiTransparency || isColorfulWatermark) && hasHighContrast;
    }

    hasHighContrast(x, y, width, height, data) {
        const centerIndex = (y * width + x) * 4;
        const centerR = data[centerIndex];
        const centerG = data[centerIndex + 1];
        const centerB = data[centerIndex + 2];
        const centerBrightness = (centerR + centerG + centerB) / 3;
        
        const surroundingColors = this.getSurroundingColors(x, y, width, height, data);
        if (surroundingColors.length === 0) return false;
        
        let totalDiff = 0;
        surroundingColors.forEach(color => {
            const colorBrightness = (color.r + color.g + color.b) / 3;
            totalDiff += Math.abs(centerBrightness - colorBrightness);
        });
        
        const avgDiff = totalDiff / surroundingColors.length;
        // 降低对比度阈值，使其更敏感
        return avgDiff > 20;
    }

    // 彩色水印检测
    isColorfulWatermark(r, g, b, x, y, width, height, data) {
        const surroundingColors = this.getSurroundingColors(x, y, width, height, data);
        if (surroundingColors.length === 0) return false;
        
        let totalColorDiff = 0;
        surroundingColors.forEach(color => {
            const colorDiff = Math.abs(r - color.r) + Math.abs(g - color.g) + Math.abs(b - color.b);
            totalColorDiff += colorDiff;
        });
        
        const avgColorDiff = totalColorDiff / surroundingColors.length;
        // 如果颜色差异很大，可能是彩色水印
        return avgColorDiff > 100;
    }

    getSurroundingColors(x, y, width, height, data) {
        const colors = [];
        const radius = 2;
        
        for (let dy = -radius; dy <= radius; dy++) {
            for (let dx = -radius; dx <= radius; dx++) {
                if (dx === 0 && dy === 0) continue;
                
                const nx = x + dx;
                const ny = y + dy;
                
                if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
                    const index = (ny * width + nx) * 4;
                    colors.push({
                        r: data[index],
                        g: data[index + 1],
                        b: data[index + 2],
                        a: data[index + 3]
                    });
                }
            }
        }
        
        return colors;
    }

    averageColor(colors) {
        if (colors.length === 0) return { r: 255, g: 255, b: 255, a: 255 };
        
        const sum = colors.reduce((acc, color) => ({
            r: acc.r + color.r,
            g: acc.g + color.g,
            b: acc.b + color.b,
            a: acc.a + color.a
        }), { r: 0, g: 0, b: 0, a: 0 });
        
        return {
            r: Math.round(sum.r / colors.length),
            g: Math.round(sum.g / colors.length),
            b: Math.round(sum.b / colors.length),
            a: Math.round(sum.a / colors.length)
        };
    }

    enhancePixel(r, g, b, a) {
        // 轻微增强非水印区域的颜色
        const enhanced = {
            r: Math.min(255, Math.max(0, r * 1.05)),
            g: Math.min(255, Math.max(0, g * 1.05)),
            b: Math.min(255, Math.max(0, b * 1.05)),
            a: a
        };
        
        return enhanced;
    }

    showResult() {
        const beforeImage = document.getElementById('beforeImage');
        const afterImage = document.getElementById('afterImage');
        
        beforeImage.src = this.originalImage.src;
        afterImage.src = this.canvas.toDataURL();
        
        // 显示处理信息
        this.originalSize.textContent = `${this.originalImage.naturalWidth} x ${this.originalImage.naturalHeight}`;
        this.processedSize.textContent = `${this.canvas.width} x ${this.canvas.height}`;
        
        const totalPixels = this.canvas.width * this.canvas.height;
        const watermarkPercentage = ((this.watermarkPixelCount / totalPixels) * 100).toFixed(2);
        this.watermarkAreas.textContent = `${this.watermarkPixelCount.toLocaleString()} 像素 (${watermarkPercentage}%)`;
        
        // 如果检测到水印，显示处理信息
        if (this.watermarkPixelCount > 0) {
            this.processingInfo.style.display = 'block';
        } else {
            this.processingInfo.style.display = 'none';
        }
        
        console.log('处理完成，水印像素数:', this.watermarkPixelCount);
        console.log('总像素数:', totalPixels);
        console.log('水印占比:', watermarkPercentage + '%');
        
        this.previewContainer.style.display = 'none';
        this.resultContainer.style.display = 'block';
    }

    downloadImage() {
        const link = document.createElement('a');
        link.download = 'watermark_removed.png';
        link.href = this.canvas.toDataURL();
        link.click();
    }

    resetToUpload() {
        this.uploadArea.style.display = 'block';
        this.previewContainer.style.display = 'none';
        this.resultContainer.style.display = 'none';
        this.imageInput.value = '';
        this.originalImageData = null;
        this.watermarkPixelCount = 0;
        
        // 清理canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        console.log('已重置图片处理状态');
    }

    showLoading() {
        this.loading.style.display = 'flex';
    }

    hideLoading() {
        this.loading.style.display = 'none';
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new WatermarkRemover();
});