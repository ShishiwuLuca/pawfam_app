<template>
	<view class="recordDetail">
		<GlassNavbar ref="navbar" :title="t('报告详情')" />
		<view v-if="loading" class="loading-wrap">
			<text class="loading-wrap__text">{{ t('报告加载中...') }}</text>
		</view>
		<view v-else-if="schemaBroken" class="loading-wrap">
			<text class="loading-wrap__text">{{ t('报告数据不完整') }}</text>
		</view>
		<view v-else class="mainView">
			<template v-if="['1','2','3','4','5','6','7','8','21'].includes(String(recordData.subModuleType))">
				<text class="mainTitle1">{{ t(typeFormat(recordData.subModuleType)) }} {{ t('报告') }}</text>
				<text class="mainTitle2"
					v-if="['3','4','5','6','7','8'].includes(String(recordData.subModuleType))">{{ t('基于图片的体征分析报告') }}</text>
				<text class="mainTitle2" v-else>{{ t('基于图片的智能识别报告') }}</text>
			</template>
			<!-- 品种 -->
			<template v-if="recordData.subModuleType == 1 || recordData.subModuleType == 21">
				<view class="reportInfo">
					<view class="infoView">
						<view class="info">
							<view class="title">
								<view class="underLine"></view>
								<text class="text">{{recordData.reportInfo.title}}</text>
								<text class="text1">{{recordData.reportInfo.title}}</text>
							</view>
							<text class="similarity">{{ t('相似匹配度达到了') }}<text
									class="num">{{recordData.report.result.prob[0].pct}}%</text></text>
						</view>
						<image class="uploadImg" :src="recordData.report.img_url" mode="aspectFill"
							@click="previewPicture(recordData.report.img_url)"></image>
					</view>
					<view class="content">
						{{recordData.reportInfo.content}}
					</view>
				</view>
				<view class="resultView">
					<view class="chartView">
						<view class="chart">
							<pieChart :size="100" :data="chartData"></pieChart>
						</view>
						<view class="resultList">
							<view class="resultItem" v-for="(result, index) in recordData.report.result.prob">
								<view class="color" :style="{background: chartData[index].color}"></view>
								<text class="pct">{{result.pct}}%</text>
								<text class="breed">{{result.breed}}</text>
							</view>
						</view>
					</view>
					<view class="reasonsView">
						<text class="title">{{ t('分析理由') }}</text>
						<text class="reasonContent"
							v-for="(result, index) in recordData.report.result.prob">{{index + 1}}.{{result.reason}}</text>
					</view>
					<view class="tipView">
						<uni-icons class="icon" type="info" color="#1EB3FF" size="12"></uni-icons>
						<text class="tip">{{recordData.report.result.tip}}</text>
					</view>
				</view>
				<view class="adviceView">
					<text class="title">{{ t('品种介绍') }}</text>
					<view class="tabsList">
						<view class="tabItem" :class="index == tabIndex?'active':''"
							v-for="(advice, index) in recordData.report.advice" @click="tabIndex = index">
							{{advice.title}}
						</view>
					</view>
					<view class="adviceContent">
						<text class="text2">{{recordData.report.advice[tabIndex].title}}</text>
						<text class="text1">{{recordData.report.advice[tabIndex].description.summary_words}}</text>
						<text class="text2">{{recordData.report.advice[tabIndex].description.explaination}}</text>
						<text class="text1">{{recordData.report.advice[tabIndex].description.summary_words2}}</text>
						<text class="text2">{{recordData.report.advice[tabIndex].description.explaination2}}</text>
					</view>
				</view>
				<view class="recgView">
					<text class="title">{{ t('识别项') }}</text>
					<view class="recgItem" v-for="recg in recordData.report.recg.report">
						<text class="label">{{recg.name}}</text>
						<text class="value">{{recg.feature}}</text>
					</view>
				</view>
			</template>
			<!-- 情绪 -->
			<template v-if="recordData.subModuleType == 2">
				<view class="emotionReport">
					<view class="title">
						<view class="underLine"></view>
						<text class="text">{{recordData.report.result.emotion}}</text>
						<text class="text1">{{recordData.report.result.emotion}}</text>
					</view>
					<text
						class="result">{{ t('周围好像是有东西引起') }}{{recordData.report.result.breed}}{{ t('的') }}
						{{recordData.report.result.emotion}}?</text>
					<view class="advice">
						{{recordData.report.result.advice}}
					</view>
				</view>
				<view class="emotionProb">
					<view class="probView">
						<view class="leftProb">
							<view class="probItem">
								<text class="pct">{{recordData.report.result.prob[0].pct}}</text>
								<text class="part">{{recordData.report.result.prob[0].part}}</text>
							</view>
							<view class="probItem">
								<text class="pct">{{recordData.report.result.prob[1].pct}}</text>
								<text class="part">{{recordData.report.result.prob[1].part}}</text>
							</view>
						</view>
						<image class="uploadImg" :src="recordData.report.img_url"
							@click="previewPicture(recordData.report.img_url)"></image>
						<view class="rightProb">
							<view class="probItem">
								<text class="pct">{{recordData.report.result.prob[2].pct}}</text>
								<text class="part">{{recordData.report.result.prob[2].part}}</text>
							</view>
							<view class="probItem">
								<text class="pct">{{recordData.report.result.prob[3].pct}}</text>
								<text class="part">{{recordData.report.result.prob[3].part}}</text>
							</view>
						</view>
					</view>
					<view class="reasonsView">
						<text class="title">{{ t('分析理由') }}</text>
						<text class="reason"
							v-for="(prob, index) in recordData.report.result.prob">{{index+1}}.{{prob.reason}}</text>
					</view>
				</view>
				<view class="emotionRecg">
					<text class="title">{{ t('识别项') }}</text>
					<view class="recgList">
						<view class="recgItem" v-for="recg in recordData.report.recg.report">
							<text class="label">{{recg.name}}</text>
							<text class="value">{{recg.feature}}</text>
						</view>
					</view>
				</view>
				<view class="emotionAdvice">
					<text class="title">{{ t('互动建议') }}</text>
					<view class="guideItem" v-for="advice in recordData.report.advice.options">
						<text class="title">{{advice.title}}</text>
						<text class="desc">{{advice.description}}</text>
					</view>
				</view>
			</template>
			<!-- 特征 -->
			<template v-if="['3','4','5','6','7','8'].includes(String(recordData.subModuleType))">
				<template v-if="recordData.report.recg.is_healthy == 1">
					<view class="reportView">
						<text class="title">{{ t('检测结果') }}</text>
						<view class="reportInfoHealth">
							<view class="title">
								<view class="underLine"></view>
								<text class="text">{{ t(typeFormat(recordData.subModuleType)) }}
									{{recordData.report.overall_health_status}}</text>
								<text class="text1">{{ t(typeFormat(recordData.subModuleType)) }}
									{{recordData.report.overall_health_status}}</text>
							</view>
							<text class="levelText">{{ t('健康水平超过') }}<text
									class="num">96.7%</text>{{ t('的用户') }}
							</text>
							<text
								class="infoText">{{ t('当前') }}{{ t(typeFormat(recordData.subModuleType)) }}{{ t('状态良好，请继续保持') }}</text>
						</view>
					</view>
					<view class="recgHealth">
						<text class="title">{{ t('识别项') }}</text>
						<view class="recgList">
							<view class="recgItem" v-for="recg in recordData.report.recg.report_normal">
								<text class="label">{{recg.name}}</text>
								<text class="value">{{recg.feature}}</text>
							</view>
						</view>
					</view>
					<view class="suggestHealth">
						<text class="title">{{ t('健康指导') }}</text>
						<view class="guideItem" v-for="guide in recordData.report.suggest.health_guide">
							<text class="name">{{guide.name}}</text>
							<text class="desc">{{guide.desc}}</text>
						</view>
					</view>
				</template>
				<template v-if="recordData.report.recg.is_healthy == 0">
					<view class="reportView">
						<text class="title">{{ t('检测结果') }}</text>
						<view class="reportInfoUnhealth">
							<view class="riskList">
								<view class="riskItem" v-for="risk in recordData.report.report_risk">
									<view class="dataView">
										<text class="name">{{risk.name}}</text>
										<text class="risk">{{risk.risk}}%</text>
									</view>
									<view class="progress"><view class="progress__bar" :style="{ width: Number(risk.risk) + '%' }"></view></view>
								</view>
							</view>
							<image class="uploadImg" :src="recordData.report.img_url" mode="aspectFill"
								@click="previewPicture(recordData.reportInfo.imgUrl)"></image>
						</view>
					</view>
					<view class="recgViewUnhealth">
						<text class="title">{{ t('识别项') }}</text>
						<view class="tabView">
							<view class="tabItem" :class="isNormal?'':'active'" @click="isNormal = false">
								<text class="text">Abnormal</text>
							</view>
							<view class="tabItem" :class="isNormal?'active':''" @click="isNormal = true">
								<text class="text">Normal</text>
							</view>
						</view>
						<view class="recgList" v-if="!isNormal">
							<view class="recgItem" v-for="recg in recordData.report.recg.report_abnormal">
								<text class="label">{{recg.name}}</text>
								<text class="value">{{recg.feature}}</text>
							</view>
						</view>
						<view class="recgList" v-if="isNormal">
							<view class="recgItem" v-for="recg in recordData.report.recg.report_normal">
								<text class="label">{{recg.name}}</text>
								<text class="value">{{recg.feature}}</text>
							</view>
						</view>
					</view>
					<view class="diseaseUnhealth">
						<text class="title">{{recordData.report.report_risk[0].name}}</text>
						<view class="tabsList">
							<view class="tabItem" :class="diseaseTab == 'symptom'?'active':''"
								@click="diseaseTab = 'symptom'">
								<text class="text">{{ t('常见症状') }}</text>
							</view>
							<view class="tabItem" :class="diseaseTab == 'reason'?'active':''"
								@click="diseaseTab = 'reason'">
								<text class="text">{{ t('病因分析') }}</text>
							</view>
							<view class="tabItem" :class="diseaseTab == 'precautions'?'active':''"
								@click="diseaseTab = 'precautions'">
								<text class="text">{{ t('预防措施') }}</text>
							</view>
							<view class="tabItem" :class="diseaseTab == 'attention'?'active':''"
								@click="diseaseTab = 'attention'">
								<text class="text">{{ t('注意事项') }}</text>
							</view>
						</view>
						<view class="diseaseContent">
							<view class="contentItem">
								<text class="title">{{recordData.report.disease[diseaseTab].title}}</text>
								<text class="content">{{recordData.report.disease[diseaseTab].content}}</text>
							</view>
							<view class="contentItem">
								<text class="title">{{recordData.report.disease[diseaseTab].title2}}</text>
								<text class="content">{{recordData.report.disease[diseaseTab].content2}}</text>
							</view>
						</view>
					</view>
					<view class="suggestUnhealth">
						<text class="title">{{ t('治疗建议') }}</text>
						<text class="summary">{{recordData.report.suggest.summary}}</text>
						<view class="medicineList">
							<view class="medicineItem" v-for="medicine in recordData.report.suggest.medicine_info">
								<view class="nameView">
									<text class="name">{{medicine.name}}</text>
									<view class="duration">
										<text class="text">{{medicine.duration}}</text>
									</view>
								</view>
								<view class="infoView">
									<text class="text">{{medicine.form}} | {{medicine.dosage}} |
										{{medicine.frequency}}</text>
								</view>
								<view class="additional">
									<view class="medicineView">

										<image class="medicineImage"
											src="https://pet-plus-app.oss-eu-west-1.aliyuncs.com/appFile/Ai/yao.png"
											mode="widthFix"></image>

									</view>
									<text class="text">{{medicine.additional_info}}</text>
								</view>
							</view>
						</view>
						<view class="guide">
							<text class="title">{{ t('健康指引') }}</text>
							<view class="guideItem" v-for="guide in recordData.report.suggest.health_guide">
								<text class="name">{{guide.name}}</text>
								<text class="desc">{{guide.desc}}</text>
							</view>
						</view>
						<view class="monitoringView">
							<text class="title">{{ t('监测要点') }}</text>
							<text class="content">{{recordData.report.suggest.monitoring_essentials}}</text>
						</view>
					</view>
				</template>
			</template>
			<view class="reportData" v-if="['1','2','3','4','5','6','7','8','21'].includes(String(recordData.subModuleType))">
				<text class="title">{{ t('报告信息') }}</text>
				<view class="infoItem">
					<text class="label">{{ t('生成时间:') }}</text>
					<text class="value">{{ dataFormat(recordData.createdAt) }}</text>
				</view>
				<view class="infoItem">
					<text class="label">{{ t('报告编号:') }}</text>
					<text class="value">{{recordData.sessionId}}</text>
				</view>
			</view>
			<!-- 问诊 -->
			<template v-if="recordData.subModuleType == 22">
				<view class="petInfoView">
					<image class="avatar" :src="petAvatarSrc" mode="aspectFill"></image>
					<view class="infoView">
						<text class="name">{{petInfo.name}}</text>
						<text class="info">{{getAge(petInfo.birthday)}} | {{getSex(petInfo.sex)}} |
							{{ localizedField(petInfo, 'variety') }} |
							{{petInfo.weight}}kg</text>
					</view>
				</view>
				<view class="sessionReportView">
					<view class="infoView">
						<view class="infoItem">
							<text class="label">{{ t('生成时间') }}</text>
							<text class="value">{{ dataFormat(recordData.createdAt) }}</text>
						</view>
						<view class="infoItem">
							<text class="label">{{ t('报告编号') }}</text>
							<text class="value">{{recordData.sessionId}}</text>
						</view>
					</view>
					<view class="line"></view>
					<view class="infoView">
						<view class="infoItem">
							<text class="label">{{ t('病情主诉') }}</text>
							<text class="value">{{recordData.report.review.chiefComplaint}}</text>
						</view>
						<view class="infoItem">
							<text class="label">{{ t('症状表现') }}</text>
							<text class="value">{{recordData.report.review.symptoms}}</text>
						</view>
					</view>
				</view>
				<view class="sessionDiagnosisView">
					<view class="topView">
						<view class="probability_level">
							{{ t('概率') }} {{recordData.report.result.probability_level}}
						</view>
						<view class="other-risk" @click="showOtherDignosis = true"><text>{{ t('其他潜在疾病风险') }}</text><uni-icons type="help" color="#FF6908" size="17"></uni-icons></view>
					</view>
					<view class="suspected">
						<text class="text">{{recordData.report.result.diagnosis.suspected}}</text>
						<text class="text1">{{recordData.report.result.diagnosis.suspected}}</text>
						<view class="underLine"></view>
					</view>
					<text class="description">{{recordData.report.result.diagnosis.description}}</text>
					<view class="severity">
						<view class="severityItem">
							<uni-icons type="arrowdown" :color="recordData.report.result.diagnosis.severity_of_the_illness == 'Slight'?'#36C9DB':'#FFFFFF'" size="18"></uni-icons>
							<view class="color" style="background-color: #36C9DB;"></view>
							<text class="text">{{ t('轻微') }}</text>
						</view>
						<view class="severityItem">
							<uni-icons type="arrowdown" :color="recordData.report.result.diagnosis.severity_of_the_illness == 'Medium'?'#38A0EF':'#FFFFFF'" size="18"></uni-icons>
							<view class="color" style="background-color: #38A0EF;"></view>
							<text class="text">{{ t('中等') }}</text>
						</view>
						<view class="severityItem">
							<uni-icons type="arrowdown" :color="recordData.report.result.diagnosis.severity_of_the_illness == 'Medium_high'?'#FC8835':'#FFFFFF'" size="18"></uni-icons>
							<view class="color" style="background-color: #FC8835;"></view>
							<text class="text">{{ t('中高') }}</text>
						</view>
						<view class="severityItem">
							<uni-icons type="arrowdown" :color="recordData.report.result.diagnosis.severity_of_the_illness == 'Severe'?'#FC4744':'#FFFFFF'" size="18"></uni-icons>
							<view class="color" style="background-color: #FC4744;"></view>
							<text class="text">{{ t('重度') }}</text>
						</view>
					</view>
				</view>

				<view class="sessionResultView">
					<text class="title">{{ t('分析结果') }}</text>
					<view class="resultList">
						<view class="resultItem" :class="resultType == 1?'active':''" @click="resultType = 1">
							<view class="text">{{ t('外部图') }}<text class="badge">{{ recordData.report.result.externalImage.length }}</text></view>
						</view>
						<view class="resultItem" :class="resultType == 2?'active':''" @click="resultType = 2">
							<view class="text">{{ t('内部图') }}<text class="badge">{{ recordData.report.result.internalImage.length }}</text></view>
						</view>
						<view class="resultItem" :class="resultType == 3?'active':''" @click="resultType = 3">
							<view class="text">{{ t('骨骼图') }}<text class="badge">{{ recordData.report.result.skeletalImage.length }}</text></view>
						</view>
					</view>
					<template v-if="petInfo.type == 1">
						<view class="imageView" v-if="resultType == 1">
							<image class="image"
								src="https://pet-plus-app.oss-eu-west-1.aliyuncs.com/appFile/Ai/ai_cat_01.png"></image>
							<view class="tagView" :class="recordData.report.result.externalImage.includes('五官')?'active':''" style="top: 160rpx;left: 30rpx">
								<view v-if="!recordData.report.result.externalImage.includes('五官')" class="circle"></view>
								<uni-icons v-else type="info-filled" color="#FF6908" size="15"></uni-icons>
								<text class="text">{{ t('五官') }}</text>
							</view>	
							<view class="tagView" :class="recordData.report.result.externalImage.includes('颈部')?'active':''" style="top: 90rpx;left: 180rpx">
								<view v-if="!recordData.report.result.externalImage.includes('颈部')" class="circle"></view>
								<uni-icons v-else type="info-filled" color="#FF6908" size="15"></uni-icons>
								<text class="text">{{ t('颈部') }}</text>
							</view>	
							<view class="tagView" :class="recordData.report.result.externalImage.includes('背部')?'active':''" style="top: 120rpx;right: 200rpx;">
								<view v-if="!recordData.report.result.externalImage.includes('背部')" class="circle"></view>
								<uni-icons v-else type="info-filled" color="#FF6908" size="15"></uni-icons>
								<text class="text">{{ t('背部') }}</text>
							</view>	
							<view class="tagView" :class="recordData.report.result.externalImage.includes('尾部')?'active':''" style="top: 200rpx;right: 40rpx">
								<view v-if="!recordData.report.result.externalImage.includes('尾部')" class="circle"></view>
								<uni-icons v-else type="info-filled" color="#FF6908" size="15"></uni-icons>
								<text class="text">{{ t('尾部') }}</text>
							</view>	
							<view class="tagView" :class="recordData.report.result.externalImage.includes('四肢')?'active':''" style="bottom: 140rpx;left: 20rpx;">
								<view v-if="!recordData.report.result.externalImage.includes('四肢')" class="circle"></view>
								<uni-icons v-else type="info-filled" color="#FF6908" size="15"></uni-icons>
								<text class="text">{{ t('四肢') }}</text>
							</view>	
							<view class="tagView" :class="recordData.report.result.externalImage.includes('腹部')?'active':''" style="bottom: 100rpx;left: 280rpx">
								<view v-if="!recordData.report.result.externalImage.includes('腹部')" class="circle"></view>
								<uni-icons v-else type="info-filled" color="#FF6908" size="15"></uni-icons>
								<text class="text">{{ t('腹部') }}</text>
							</view>	
							<view class="tagView" :class="recordData.report.result.externalImage.includes('皮肤')?'active':''" style="bottom: 140rpx;right: 60rpx">
								<view v-if="!recordData.report.result.externalImage.includes('皮肤')" class="circle"></view>
								<uni-icons v-else type="info-filled" color="#FF6908" size="15"></uni-icons>
								<text class="text">{{ t('皮肤') }}</text>
							</view>	
						</view>
						<view class="imageView" v-if="resultType == 2">
							<image class="image"
								src="https://pet-plus-app.oss-eu-west-1.aliyuncs.com/appFile/Ai/ai_cat_02.png"></image>
							<view class="tagView" :class="recordData.report.result.internalImage.includes('大脑')?'active':''" style="top: 120rpx;left: 10rpx">
								<view v-if="!recordData.report.result.internalImage.includes('大脑')" class="circle"></view>
								<uni-icons v-else type="info-filled" color="#FF6908" size="15"></uni-icons>
								<text class="text">{{ t('大脑') }}</text>
							</view>	
							<view class="tagView" :class="recordData.report.result.internalImage.includes('肺部')?'active':''" style="top: 60rpx;left: 120rpx">
								<view v-if="!recordData.report.result.internalImage.includes('肺部')" class="circle"></view>
								<uni-icons v-else type="info-filled" color="#FF6908" size="15"></uni-icons>
								<text class="text">{{ t('肺部') }}</text>
							</view>
							<view class="tagView" :class="recordData.report.result.internalImage.includes('肝脏')?'active':''" style="top: 120rpx;left: 250rpx">
								<view v-if="!recordData.report.result.internalImage.includes('肝脏')" class="circle"></view>
								<uni-icons v-else type="info-filled" color="#FF6908" size="15"></uni-icons>
								<text class="text">{{ t('肝脏') }}</text>
							</view>
							<view class="tagView" :class="recordData.report.result.internalImage.includes('肾')?'active':''" style="top: 60rpx;right: 160rpx">
								<view v-if="!recordData.report.result.internalImage.includes('肾')" class="circle"></view>
								<uni-icons v-else type="info-filled" color="#FF6908" size="15"></uni-icons>
								<text class="text">{{ t('肾') }}</text>
							</view>
							<view class="tagView" :class="recordData.report.result.internalImage.includes('肠道')?'active':''" style="top: 140rpx;right: 20rpx">
								<view v-if="!recordData.report.result.internalImage.includes('肠道')" class="circle"></view>
								<uni-icons v-else type="info-filled" color="#FF6908" size="15"></uni-icons>
								<text class="text">{{ t('肠道') }}</text>
							</view>
							<view class="tagView" :class="recordData.report.result.internalImage.includes('生殖系统')?'active':''" style="top: 230rpx;right: 10rpx">
								<view v-if="!recordData.report.result.internalImage.includes('生殖系统')" class="circle"></view>
								<uni-icons v-else type="info-filled" color="#FF6908" size="15"></uni-icons>
								<text class="text">{{ t('生殖系统') }}</text>
							</view>
							<view class="tagView" :class="recordData.report.result.internalImage.includes('气管')?'active':''" style="bottom: 160rpx;left: 10rpx">
								<view v-if="!recordData.report.result.internalImage.includes('气管')" class="circle"></view>
								<uni-icons v-else type="info-filled" color="#FF6908" size="15"></uni-icons>
								<text class="text">{{ t('气管') }}</text>
							</view>
							<view class="tagView" :class="recordData.report.result.internalImage.includes('心脏')?'active':''" style="bottom: 80rpx;left: 60rpx">
								<view v-if="!recordData.report.result.internalImage.includes('心脏')" class="circle"></view>
								<uni-icons v-else type="info-filled" color="#FF6908" size="15"></uni-icons>
								<text class="text">{{ t('心脏') }}</text>
							</view>
							<view class="tagView" :class="recordData.report.result.internalImage.includes('胃')?'active':''" style="bottom: 100rpx;left: 210rpx">
								<view v-if="!recordData.report.result.internalImage.includes('胃')" class="circle"></view>
								<uni-icons v-else type="info-filled" color="#FF6908" size="15"></uni-icons>
								<text class="text">{{ t('胃') }}</text>
							</view>
							<view class="tagView" :class="recordData.report.result.internalImage.includes('胰腺')?'active':''" style="bottom: 20rpx;right: 180rpx">
								<view v-if="!recordData.report.result.internalImage.includes('胰腺')" class="circle"></view>
								<uni-icons v-else type="info-filled" color="#FF6908" size="15"></uni-icons>
								<text class="text">{{ t('胰腺') }}</text>
							</view>
							<view class="tagView" :class="recordData.report.result.internalImage.includes('脾')?'active':''" style="bottom: 80rpx;right: 40rpx">
								<view v-if="!recordData.report.result.internalImage.includes('脾')" class="circle"></view>
								<uni-icons v-else type="info-filled" color="#FF6908" size="15"></uni-icons>
								<text class="text">{{ t('脾') }}</text>
							</view>
							<view class="tagView" :class="recordData.report.result.internalImage.includes('膀胱')?'active':''" style="bottom: 170rpx;right: 20rpx">
								<view v-if="!recordData.report.result.internalImage.includes('膀胱')" class="circle"></view>
								<uni-icons v-else type="info-filled" color="#FF6908" size="15"></uni-icons>
								<text class="text">{{ t('膀胱') }}</text>
							</view>
						</view>
						<view class="imageView" v-if="resultType == 3">
							<image class="image"
								src="https://pet-plus-app.oss-eu-west-1.aliyuncs.com/appFile/Ai/ai_cat_03.png"></image>
							<view class="tagView" :class="recordData.report.result.skeletalImage.includes('颅骨')?'active':''" style="top: 100rpx;left: 30rpx">
								<view v-if="!recordData.report.result.skeletalImage.includes('颅骨')" class="circle"></view>
								<uni-icons v-else type="info-filled" color="#FF6908" size="15"></uni-icons>
								<text class="text">{{ t('颅骨') }}</text>
							</view>
							<view class="tagView" :class="recordData.report.result.skeletalImage.includes('关节')?'active':''" style="top: 80rpx;left: 200rpx">
								<view v-if="!recordData.report.result.skeletalImage.includes('关节')" class="circle"></view>
								<uni-icons v-else type="info-filled" color="#FF6908" size="15"></uni-icons>
								<text class="text">{{ t('关节') }}</text>
							</view>
							<view class="tagView" :class="recordData.report.result.skeletalImage.includes('脊椎')?'active':''" style="top: 120rpx;right: 160rpx">
								<view v-if="!recordData.report.result.skeletalImage.includes('脊椎')" class="circle"></view>
								<uni-icons v-else type="info-filled" color="#FF6908" size="15"></uni-icons>
								<text class="text">{{ t('脊椎') }}</text>
							</view>
							<view class="tagView" :class="recordData.report.result.skeletalImage.includes('骨盆')?'active':''" style="top: 180rpx;right: 30rpx">
								<view v-if="!recordData.report.result.skeletalImage.includes('骨盆')" class="circle"></view>
								<uni-icons v-else type="info-filled" color="#FF6908" size="15"></uni-icons>
								<text class="text">{{ t('骨盆') }}</text>
							</view>
							<view class="tagView" :class="recordData.report.result.skeletalImage.includes('肋骨')?'active':''" style="bottom: 160rpx;left: 20rpx">
								<view v-if="!recordData.report.result.skeletalImage.includes('肋骨')" class="circle"></view>
								<uni-icons v-else type="info-filled" color="#FF6908" size="15"></uni-icons>
								<text class="text">{{ t('肋骨') }}</text>
							</view>
							<view class="tagView" :class="recordData.report.result.skeletalImage.includes('肢体骨')?'active':''" style="bottom: 120rpx;right: 30rpx">
								<view v-if="!recordData.report.result.skeletalImage.includes('肢体骨')" class="circle"></view>
								<uni-icons v-else type="info-filled" color="#FF6908" size="15"></uni-icons>
								<text class="text">{{ t('肢体骨') }}</text>
							</view>
						</view>
					</template>
					<template v-if="petInfo.type == 2">
						<view class="imageView" v-if="resultType == 1">
							<image class="image"
								src="https://pet-plus-app.oss-eu-west-1.aliyuncs.com/appFile/Ai/ai_dog_01.png"></image>
							<view class="tagView" :class="recordData.report.result.externalImage.includes('五官')?'active':''" style="top: 200rpx;left: 10rpx">
								<view v-if="!recordData.report.result.externalImage.includes('五官')" class="circle"></view>
								<uni-icons v-else type="info-filled" color="#FF6908" size="15"></uni-icons>
								<text class="text">{{ t('五官') }}</text>
							</view>	
							<view class="tagView" :class="recordData.report.result.externalImage.includes('颈部')?'active':''" style="top: 90rpx;left: 180rpx">
								<view v-if="!recordData.report.result.externalImage.includes('颈部')" class="circle"></view>
								<uni-icons v-else type="info-filled" color="#FF6908" size="15"></uni-icons>
								<text class="text">{{ t('颈部') }}</text>
							</view>	
							<view class="tagView" :class="recordData.report.result.externalImage.includes('背部')?'active':''" style="top: 100rpx;right: 160rpx;">
								<view v-if="!recordData.report.result.externalImage.includes('背部')" class="circle"></view>
								<uni-icons v-else type="info-filled" color="#FF6908" size="15"></uni-icons>
								<text class="text">{{ t('背部') }}</text>
							</view>	
							<view class="tagView" :class="recordData.report.result.externalImage.includes('尾部')?'active':''" style="top: 200rpx;right: 20rpx">
								<view v-if="!recordData.report.result.externalImage.includes('尾部')" class="circle"></view>
								<uni-icons v-else type="info-filled" color="#FF6908" size="15"></uni-icons>
								<text class="text">{{ t('尾部') }}</text>
							</view>	
							<view class="tagView" :class="recordData.report.result.externalImage.includes('四肢')?'active':''" style="bottom: 140rpx;left: 60rpx;">
								<view v-if="!recordData.report.result.externalImage.includes('四肢')" class="circle"></view>
								<uni-icons v-else type="info-filled" color="#FF6908" size="15"></uni-icons>
								<text class="text">{{ t('四肢') }}</text>
							</view>	
							<view class="tagView" :class="recordData.report.result.externalImage.includes('腹部')?'active':''" style="bottom: 140rpx;left: 280rpx">
								<view v-if="!recordData.report.result.externalImage.includes('腹部')" class="circle"></view>
								<uni-icons v-else type="info-filled" color="#FF6908" size="15"></uni-icons>
								<text class="text">{{ t('腹部') }}</text>
							</view>	
							<view class="tagView" :class="recordData.report.result.externalImage.includes('皮肤')?'active':''" style="bottom: 140rpx;right: 60rpx">
								<view v-if="!recordData.report.result.externalImage.includes('皮肤')" class="circle"></view>
								<uni-icons v-else type="info-filled" color="#FF6908" size="15"></uni-icons>
								<text class="text">{{ t('皮肤') }}</text>
							</view>	
						</view>
						<view class="imageView" v-if="resultType == 2">
							<image class="image"
								src="https://pet-plus-app.oss-eu-west-1.aliyuncs.com/appFile/Ai/ai_dog_02.png"></image>
							<view class="tagView" :class="recordData.report.result.internalImage.includes('大脑')?'active':''" style="top: 70rpx;left: 10rpx">
								<view v-if="!recordData.report.result.internalImage.includes('大脑')" class="circle"></view>
								<uni-icons v-else type="info-filled" color="#FF6908" size="15"></uni-icons>
								<text class="text">{{ t('大脑') }}</text>
							</view>	
							<view class="tagView" :class="recordData.report.result.internalImage.includes('肺部')?'active':''" style="top: 30rpx;left: 160rpx">
								<view v-if="!recordData.report.result.internalImage.includes('肺部')" class="circle"></view>
								<uni-icons v-else type="info-filled" color="#FF6908" size="15"></uni-icons>
								<text class="text">{{ t('肺部') }}</text>
							</view>
							<view class="tagView" :class="recordData.report.result.internalImage.includes('肝脏')?'active':''" style="top: 100rpx;left: 250rpx">
								<view v-if="!recordData.report.result.internalImage.includes('肝脏')" class="circle"></view>
								<uni-icons v-else type="info-filled" color="#FF6908" size="15"></uni-icons>
								<text class="text">{{ t('肝脏') }}</text>
							</view>
							<view class="tagView" :class="recordData.report.result.internalImage.includes('肾')?'active':''" style="top: 40rpx;right: 160rpx">
								<view v-if="!recordData.report.result.internalImage.includes('肾')" class="circle"></view>
								<uni-icons v-else type="info-filled" color="#FF6908" size="15"></uni-icons>
								<text class="text">{{ t('肾') }}</text>
							</view>
							<view class="tagView" :class="recordData.report.result.internalImage.includes('肠道')?'active':''" style="top: 120rpx;right: 20rpx">
								<view v-if="!recordData.report.result.internalImage.includes('肠道')" class="circle"></view>
								<uni-icons v-else type="info-filled" color="#FF6908" size="15"></uni-icons>
								<text class="text">{{ t('肠道') }}</text>
							</view>
							<view class="tagView" :class="recordData.report.result.internalImage.includes('生殖系统')?'active':''" style="top: 280rpx;right: 10rpx">
								<view v-if="!recordData.report.result.internalImage.includes('生殖系统')" class="circle"></view>
								<uni-icons v-else type="info-filled" color="#FF6908" size="15"></uni-icons>
								<text class="text">{{ t('生殖系统') }}</text>
							</view>
							<view class="tagView" :class="recordData.report.result.internalImage.includes('气管')?'active':''" style="bottom: 260rpx;left: 10rpx">
								<view v-if="!recordData.report.result.internalImage.includes('气管')" class="circle"></view>
								<uni-icons v-else type="info-filled" color="#FF6908" size="15"></uni-icons>
								<text class="text">{{ t('气管') }}</text>
							</view>
							<view class="tagView" :class="recordData.report.result.internalImage.includes('心脏')?'active':''" style="bottom: 180rpx;left: 60rpx">
								<view v-if="!recordData.report.result.internalImage.includes('心脏')" class="circle"></view>
								<uni-icons v-else type="info-filled" color="#FF6908" size="15"></uni-icons>
								<text class="text">{{ t('心脏') }}</text>
							</view>
							<view class="tagView" :class="recordData.report.result.internalImage.includes('胃')?'active':''" style="bottom: 110rpx;left: 180rpx">
								<view v-if="!recordData.report.result.internalImage.includes('胃')" class="circle"></view>
								<uni-icons v-else type="info-filled" color="#FF6908" size="15"></uni-icons>
								<text class="text">{{ t('胃') }}</text>
							</view>
							<view class="tagView" :class="recordData.report.result.internalImage.includes('胰腺')?'active':''" style="bottom: 40rpx;right: 200rpx">
								<view v-if="!recordData.report.result.internalImage.includes('胰腺')" class="circle"></view>
								<uni-icons v-else type="info-filled" color="#FF6908" size="15"></uni-icons>
								<text class="text">{{ t('胰腺') }}</text>
							</view>
							<view class="tagView" :class="recordData.report.result.internalImage.includes('脾')?'active':''" style="bottom: 130rpx;right: 160rpx">
								<view v-if="!recordData.report.result.internalImage.includes('脾')" class="circle"></view>
								<uni-icons v-else type="info-filled" color="#FF6908" size="15"></uni-icons>
								<text class="text">{{ t('脾') }}</text>
							</view>
							<view class="tagView" :class="recordData.report.result.internalImage.includes('膀胱')?'active':''" style="bottom: 100rpx;right: 0rpx">
								<view v-if="!recordData.report.result.internalImage.includes('膀胱')" class="circle"></view>
								<uni-icons v-else type="info-filled" color="#FF6908" size="15"></uni-icons>
								<text class="text">{{ t('膀胱') }}</text>
							</view>
						</view>
						<view class="imageView" v-if="resultType == 3">
							<image class="image"
								src="https://pet-plus-app.oss-eu-west-1.aliyuncs.com/appFile/Ai/ai_dog_03.png"></image>
							<view class="tagView" :class="recordData.report.result.skeletalImage.includes('颅骨')?'active':''" style="top: 200rpx;left: 10rpx">
								<view v-if="!recordData.report.result.skeletalImage.includes('颅骨')" class="circle"></view>
								<uni-icons v-else type="info-filled" color="#FF6908" size="15"></uni-icons>
								<text class="text">{{ t('颅骨') }}</text>
							</view>
							<view class="tagView" :class="recordData.report.result.skeletalImage.includes('关节')?'active':''" style="top: 80rpx;left: 200rpx">
								<view v-if="!recordData.report.result.skeletalImage.includes('关节')" class="circle"></view>
								<uni-icons v-else type="info-filled" color="#FF6908" size="15"></uni-icons>
								<text class="text">{{ t('关节') }}</text>
							</view>
							<view class="tagView" :class="recordData.report.result.skeletalImage.includes('脊椎')?'active':''" style="top: 100rpx;right: 160rpx">
								<view v-if="!recordData.report.result.skeletalImage.includes('脊椎')" class="circle"></view>
								<uni-icons v-else type="info-filled" color="#FF6908" size="15"></uni-icons>
								<text class="text">{{ t('脊椎') }}</text>
							</view>
							<view class="tagView" :class="recordData.report.result.skeletalImage.includes('骨盆')?'active':''" style="top: 240rpx;right: 30rpx">
								<view v-if="!recordData.report.result.skeletalImage.includes('骨盆')" class="circle"></view>
								<uni-icons v-else type="info-filled" color="#FF6908" size="15"></uni-icons>
								<text class="text">{{ t('骨盆') }}</text>
							</view>
							<view class="tagView" :class="recordData.report.result.skeletalImage.includes('肋骨')?'active':''" style="bottom: 160rpx;left: 100rpx">
								<view v-if="!recordData.report.result.skeletalImage.includes('肋骨')" class="circle"></view>
								<uni-icons v-else type="info-filled" color="#FF6908" size="15"></uni-icons>
								<text class="text">{{ t('肋骨') }}</text>
							</view>
							<view class="tagView" :class="recordData.report.result.skeletalImage.includes('肢体骨')?'active':''" style="bottom: 120rpx;right: 180rpx">
								<view v-if="!recordData.report.result.skeletalImage.includes('肢体骨')" class="circle"></view>
								<uni-icons v-else type="info-filled" color="#FF6908" size="15"></uni-icons>
								<text class="text">{{ t('肢体骨') }}</text>
							</view>
						</view>
					</template>
					<view class="descriptionView">
						<text class="title">{{ t('诊断依据') }}</text>
						<text class="description">{{recordData.report.result.diagnosis.basis}}</text>
					</view>
				</view>
				<view class="sessionAdviceView">
					<text class="title">{{ t('治疗建议') }}</text>
					<view class="adviceList">
						<view class="adviceItem" :class="adviceType == 'Initial_Treatment'?'active':''"
							@click="adviceType = 'Initial_Treatment'">
							<text class="text">{{ t('初步治疗') }}</text>
						</view>
						<view class="adviceItem" :class="adviceType == 'Persistent_Aggravation'?'active':''"
							@click="adviceType = 'Persistent_Aggravation'">
							<text class="text">{{ t('持续加重') }}</text>
						</view>
						<view class="adviceItem" :class="adviceType == 'Intensive_Treatment'?'active':''"
							@click="adviceType = 'Intensive_Treatment'">
							<text class="text">{{ t('重度治疗') }}</text>
						</view>
					</view>
					<view class="keyPointView">
						<text>{{recordData.report.advice[adviceType].KeyPoint}}</text>
					</view>
					<view class="medicineList">
						<view class="medicineItem" v-for="medicine in recordData.report.advice[adviceType].medications">
							<view class="nameView">
								<text class="name">{{medicine.Info.name}}</text>
								<view class="duration" v-if="isMedicineType(medicine, '药品')">
									<text class="text">{{medicine.Info.duration}}</text>
								</view>
							</view>
							<view class="infoView" v-if="isMedicineType(medicine, '药品')">
								<text class="text">{{medicine.Info.form}} | {{medicine.Info.dosage}} |
									{{medicine.Info.frequency}}</text>
							</view>
							<view class="additional">
								<view class="medicineView">
									<image v-if="isMedicineType(medicine, '药品')" class="medicineImage"
										src="https://pet-plus-app.oss-eu-west-1.aliyuncs.com/appFile/Ai/yao.png"
										mode="widthFix"></image>
									<image v-if="isMedicineType(medicine, '饮食')" class="medicineImage"
										src="https://pet-plus-app.oss-eu-west-1.aliyuncs.com/appFile/Ai/pet_basin.png"
										mode="widthFix"></image>
									<image v-if="isMedicineType(medicine, '手术')" class="medicineImage"
										src="https://pet-plus-app.oss-eu-west-1.aliyuncs.com/appFile/Ai/icon_surgery.png"
										mode="widthFix"></image>
									<image v-if="isMedicineType(medicine, '打针')" class="medicineImage"
										src="https://pet-plus-app.oss-eu-west-1.aliyuncs.com/appFile/Ai/icon_injection.png"
										mode="widthFix"></image>
								</view>
								<text class="text">{{medicine.Info.additional_info || medicine.Info.detail}}</text>
							</view>
						</view>
					</view>
					<view class="checkPointView">
						<text class="title">{{ t('监测要点') }}</text>
						<text class="content">{{recordData.report.advice[adviceType].CheckPoint}}</text>
					</view>
				</view>
				<view class="sessionSupplementsView">
					<text class="title">{{ t('营养品推荐') }}</text>
					<view class="medicineList">
						<view class="medicineItem" v-for="medicine in recordData.report.supplements">
							<view class="nameView">
								<text class="name">{{medicine.Info.name}}</text>
								<view class="duration">
									<text class="text">{{medicine.Info.duration}}</text>
								</view>
							</view>
							<view class="infoView">
								<text class="text">{{medicine.Info.form}} | {{medicine.Info.dosage}} |
									{{medicine.Info.frequency}}</text>
							</view>
							<view class="additional">
								<view class="medicineView">

									<image class="medicineImage"
										src="https://pet-plus-app.oss-eu-west-1.aliyuncs.com/appFile/Ai/yao.png"
										mode="widthFix"></image>

								</view>
								<text class="text">{{medicine.cause}}</text>
							</view>
						</view>
					</view>
				</view>
				<view class="sessionCheckView">
					<text class="title">{{ t('推荐检查项') }}</text>
					<view class="EssentialCheckItems">
						<text class="title">{{ t('必要检查项') }}</text>
						<text class="content">{{recordData.report.result.EssentialCheckItems}}</text>
					</view>
					<view class="RecommendCheckItems">
						<text class="title">{{ t('建议检查项') }}</text>
						<text class="content">{{recordData.report.result.RecommendCheckItems}}</text>
					</view>
					<text class="tips">{{ t('以上检查项仅供参考，请以线下兽医建议为准') }}</text>
				</view>
				<view class="sessionOrderView">
					<text class="title">{{ t('专业兽医嘱咐') }}</text>
					<view class="content">
						<text class="text">{{recordData.report.vet_order.vet_advise}}</text>
						<text class="text">{{recordData.report.vet_order.follow_up}}</text>
					</view>
				</view>
				<uni-popup ref="otherPop" type="center" :is-mask-click="true" @change="onOtherPopChange">
					<swiper circular style="width: 100vw;height: 100vh;">
						<swiper-item v-for="item in recordData.report.result.other_suspected_diagnosis" style="display: flex;align-items: center;justify-content: center;padding: 30rpx;box-sizing: border-box;" @click="showOtherDignosis = false">
							<view class="sessionDiagnosisView" @click.stop="showOtherDignosis = true">
								<view class="suspected">
									<text class="text">{{item.suspected}}</text>
									<text class="text1">{{item.suspected}}</text>
									<view class="underLine"></view>
								</view>
								<text class="description">{{item.description}}</text>
								<view class="severity">
									<view class="severityItem">
										<uni-icons type="arrowdown" :color="item.severity_of_the_illness == 'Slight'?'#36C9DB':'#FFFFFF'" size="18"></uni-icons>
										<view class="color" style="background-color: #36C9DB;"></view>
										<text class="text">{{ t('轻微') }}</text>
									</view>
									<view class="severityItem">
										<uni-icons type="arrowdown" :color="item.severity_of_the_illness == 'Medium'?'#38A0EF':'#FFFFFF'" size="18"></uni-icons>
										<view class="color" style="background-color: #38A0EF;"></view>
										<text class="text">{{ t('中等') }}</text>
									</view>
									<view class="severityItem">
										<uni-icons type="arrowdown" :color="item.severity_of_the_illness == 'Medium_high'?'#FC8835':'#FFFFFF'" size="18"></uni-icons>
										<view class="color" style="background-color: #FC8835;"></view>
										<text class="text">{{ t('中高') }}</text>
									</view>
									<view class="severityItem">
										<uni-icons type="arrowdown" :color="item.severity_of_the_illness == 'Severe'?'#FC4744':'#FFFFFF'" size="18"></uni-icons>
										<view class="color" style="background-color: #FC4744;"></view>
										<text class="text">{{ t('重度') }}</text>
									</view>
								</view>
							</view>
						</swiper-item>
					</swiper>
				</uni-popup>
			</template>
		</view>
	</view>
</template>

<script>
	import {
		getReport
	} from '@/services/utils/Ai.js'
	import { getCachedPets, fetchPets } from '@/stores/session.js'
	import pieChart from '@/components/pieChart/pieChart.vue'
	import GlassNavbar from '@/components/GlassNavbar/GlassNavbar.vue'
	import i18n from '@/locale/mixin.js'
	import {
		formatTimestamp
	} from '@/utils/tool.js'
	export default {
		mixins: [i18n],
		components: {
			GlassNavbar,
			pieChart
		},
		data() {
			return {
				loading: false,
				schemaBroken: false,
				sessionId: null,
				type: null,
				recordData: {},
				petInfo: {},
				tabIndex: 0,
				isNormal: false,
				diseaseTab: 'symptom',
				signsOptions: [{
						id: 1,
						name: '品种'
					},{
						id: 21,
						name: '品种'
					},
					{
						id: 2,
						name: '情绪'
					},
					{
						id: 3,
						name: '口腔'
					},
					{
						id: 4,
						name: '排泄物'
					},
					{
						id: 5,
						name: '呕吐物'
					},
					{
						id: 6,
						name: '皮肤'
					},
					{
						id: 7,
						name: '耳道'
					}, {
						id: 8,
						name: '眼睛',
					},
				],
				sexlist: [{
						// name: '公',
						name: '公',
						type: 1
					},
					{
						// name: '母',
						name: '母',
						type: 2
					}
				],
				chartData: [],
				resultType: 1,
				adviceType: 'Initial_Treatment',
				showOtherDignosis: false
			};
		},
		computed: {
			petAvatarSrc() {
				const fromList = this.petInfo || {}
				const fromReport = (this.recordData && this.recordData.petInfo) || {}
				const url = fromList.img || fromList.avatar || fromReport.img || fromReport.avatar || ''
				if (!url) return '/static/logo.png'
				if (/[?&]x-oss-process=/.test(url)) return url
				return url + '?x-oss-process=image/resize,m_lfit,w_100,h_100/quality,q_65'
			}
		},
		watch: {
			showOtherDignosis(val) {
				this.$nextTick(() => {
					if (!this.$refs.otherPop) return
					if (val) this.$refs.otherPop.open()
					else this.$refs.otherPop.close()
				})
			}
		},
		onPageScroll(e) {
			this.$refs.navbar && this.$refs.navbar.updateScroll(e.scrollTop)
		},
		onLoad(options) {
			this.sessionId = options.id
			this.type = options.type
			this.loading = true
			this.getData()
		},
		methods: {
			/**
			 * 报告结构兜底，避免深层字段缺失导致白屏崩溃
			 */
			normalizeReportSchema(raw) {
				const data = raw && typeof raw === 'object' ? { ...raw } : {}
				data.reportInfo = data.reportInfo && typeof data.reportInfo === 'object'
					? data.reportInfo
					: { title: '', content: '', imgUrl: '' }
				data.reportInfo.title = data.reportInfo.title || ''
				data.reportInfo.content = data.reportInfo.content || ''

				let report = data.report
				if (typeof report === 'string') {
					try {
						report = JSON.parse(report)
					} catch (e) {
						report = {}
					}
				}
				if (!report || typeof report !== 'object') report = {}
				data.report = report

				const emptyProb = () => ({ pct: 0, breed: '', part: '', reason: '' })
				report.result = report.result && typeof report.result === 'object' ? report.result : {}
				report.result.prob = Array.isArray(report.result.prob) ? report.result.prob : []
				report.result.prob = report.result.prob.map((p) => ({
					pct: p && p.pct != null ? p.pct : 0,
					breed: (p && p.breed) || '',
					part: (p && p.part) || '',
					reason: (p && p.reason) || ''
				}))
				while (report.result.prob.length < 4) report.result.prob.push(emptyProb())
				report.result.emotion = report.result.emotion || ''
				report.result.breed = report.result.breed || ''
				report.result.advice = report.result.advice || ''
				report.result.tip = report.result.tip || ''
				report.result.probability_level = report.result.probability_level || ''
				report.result.EssentialCheckItems = report.result.EssentialCheckItems || ''
				report.result.RecommendCheckItems = report.result.RecommendCheckItems || ''
				report.result.diagnosis = report.result.diagnosis && typeof report.result.diagnosis === 'object'
					? report.result.diagnosis
					: {}
				report.result.diagnosis.suspected = report.result.diagnosis.suspected || ''
				report.result.diagnosis.description = report.result.diagnosis.description || ''
				report.result.diagnosis.basis = report.result.diagnosis.basis || ''
				report.result.diagnosis.severity_of_the_illness = report.result.diagnosis.severity_of_the_illness || ''
				report.result.externalImage = Array.isArray(report.result.externalImage) ? report.result.externalImage : []
				report.result.internalImage = Array.isArray(report.result.internalImage) ? report.result.internalImage : []
				report.result.skeletalImage = Array.isArray(report.result.skeletalImage) ? report.result.skeletalImage : []
				report.result.other_suspected_diagnosis = Array.isArray(report.result.other_suspected_diagnosis)
					? report.result.other_suspected_diagnosis
					: []

				report.recg = report.recg && typeof report.recg === 'object' ? report.recg : {}
				report.recg.report = Array.isArray(report.recg.report) ? report.recg.report : []
				report.recg.report_normal = Array.isArray(report.recg.report_normal) ? report.recg.report_normal : []
				report.recg.report_abnormal = Array.isArray(report.recg.report_abnormal) ? report.recg.report_abnormal : []

				report.report_risk = Array.isArray(report.report_risk) ? report.report_risk : []
				if (!report.report_risk.length) report.report_risk = [{ name: '', risk: 0 }]

				report.disease = report.disease && typeof report.disease === 'object' ? report.disease : {}
				;['symptom', 'reason', 'precautions', 'attention'].forEach((k) => {
					report.disease[k] = report.disease[k] && typeof report.disease[k] === 'object'
						? report.disease[k]
						: {}
					report.disease[k].title = report.disease[k].title || ''
					report.disease[k].content = report.disease[k].content || ''
					report.disease[k].title2 = report.disease[k].title2 || ''
					report.disease[k].content2 = report.disease[k].content2 || ''
				})

				report.suggest = report.suggest && typeof report.suggest === 'object' ? report.suggest : {}
				report.suggest.health_guide = Array.isArray(report.suggest.health_guide) ? report.suggest.health_guide : []
				report.suggest.medicine_info = Array.isArray(report.suggest.medicine_info) ? report.suggest.medicine_info : []
				report.suggest.summary = report.suggest.summary || ''
				report.suggest.monitoring_essentials = report.suggest.monitoring_essentials || ''

				report.review = report.review && typeof report.review === 'object' ? report.review : {}
				report.review.chiefComplaint = report.review.chiefComplaint || ''
				report.review.symptoms = report.review.symptoms || ''

				report.vet_order = report.vet_order && typeof report.vet_order === 'object' ? report.vet_order : {}
				report.vet_order.vet_advise = report.vet_order.vet_advise || ''
				report.vet_order.follow_up = report.vet_order.follow_up || ''
				report.supplements = Array.isArray(report.supplements) ? report.supplements : []
				report.img_url = report.img_url || ''
				report.overall_health_status = report.overall_health_status || ''

				const emptyAdviceDesc = () => ({
					summary_words: '',
					explaination: '',
					summary_words2: '',
					explaination2: ''
				})
				const emptySessionAdvice = () => ({
					KeyPoint: '',
					CheckPoint: '',
					medications: []
				})
				const type = String(data.subModuleType || '')
				if (type === '22') {
					if (!report.advice || Array.isArray(report.advice) || typeof report.advice !== 'object') {
						report.advice = {}
					}
					;['Initial_Treatment', 'Persistent_Aggravation', 'Intensive_Treatment'].forEach((k) => {
						const cur = report.advice[k]
						report.advice[k] = cur && typeof cur === 'object' ? cur : emptySessionAdvice()
						report.advice[k].KeyPoint = report.advice[k].KeyPoint || ''
						report.advice[k].CheckPoint = report.advice[k].CheckPoint || ''
						report.advice[k].medications = Array.isArray(report.advice[k].medications)
							? report.advice[k].medications
							: []
					})
				} else if (type === '2') {
					if (!report.advice || Array.isArray(report.advice) || typeof report.advice !== 'object') {
						report.advice = { options: [] }
					}
					report.advice.options = Array.isArray(report.advice.options) ? report.advice.options : []
				} else {
					if (!Array.isArray(report.advice)) {
						report.advice = []
					}
					report.advice = report.advice.map((a) => ({
						title: (a && a.title) || '',
						description: {
							...emptyAdviceDesc(),
							...((a && a.description && typeof a.description === 'object') ? a.description : {})
						}
					}))
					if (!report.advice.length) {
						report.advice = [{ title: '', description: emptyAdviceDesc() }]
					}
				}

				return data
			},
			async getData() {
				uni.showLoading({ title: this.t('加载中') })
				try {
					const res = await getReport({
						session_id: this.sessionId
					})
					if (!res || res.code !== 200 || !res.data) {
						this.loading = false
						this.schemaBroken = true
						uni.hideLoading()
						return uni.showToast({ icon: 'none', title: (res && res.msg) || this.t('报告加载失败') })
					}
					let report = (res.data.report && res.data.report.data) || res.data.report || res.data
					if (typeof report === 'string') {
						try {
							report = JSON.parse(report)
						} catch (e) {
							this.loading = false
							this.schemaBroken = true
							uni.hideLoading()
							return uni.showToast({ icon: 'none', title: this.t('报告数据不完整') })
						}
					}
					if (report && typeof report.report === 'string') {
						try {
							report.report = JSON.parse(report.report)
						} catch (e) {
							report.report = {}
						}
					}
					if (!report || typeof report !== 'object') {
						this.loading = false
						this.schemaBroken = true
						uni.hideLoading()
						return uni.showToast({ icon: 'none', title: this.t('报告数据不完整') })
					}
					if (!report.subModuleType) {
						report.subModuleType = this.type
					}
					report = this.normalizeReportSchema(report)
					this.recordData = report
					this.schemaBroken = !report.subModuleType
					this.loading = false
					uni.hideLoading()

					if (report.subModuleType == 1 || report.subModuleType == 21) {
						const probs = (report.report && report.report.result && report.report.result.prob) || []
						this.chartData = probs.map((item, index) => ({
							value: Number(item.pct) || 0,
							color: index == 0 ? '#1EB3FF' : this.getSimilarColor('#1EB3FF', 70)
						}))
						if (!this.chartData.length) {
							this.chartData = [{ value: 0, color: '#1EB3FF' }]
						}
					}

					if (report.subModuleType == 22) {
						const advise = report.report && report.report.vet_order && report.report.vet_order.vet_advise
						if (advise) {
							this.recordData.report.vet_order.vet_advise = advise
								.replace('#### ', '')
								.replace(/\n#### /g, '\n\n')
						}
						this.getPetInfo()
					}
				} catch (e) {
					this.loading = false
					this.schemaBroken = true
					uni.hideLoading()
					uni.showToast({ icon: 'none', title: this.t('报告加载失败') })
				}
			},
			getPetInfo() {
				const apply = (petList) => {
					const reportPet = (this.recordData && this.recordData.petInfo) || {}
					const id = reportPet.id
					const found = (petList || []).find(
						(item) => item.pet_profile_id == id || item.id == id
					) || {}
					// 列表字段为 img；报告侧可能是 avatar，合并兜底
					this.petInfo = {
						...reportPet,
						...found,
						img: found.img || found.avatar || reportPet.img || reportPet.avatar || '',
						avatar: found.img || found.avatar || reportPet.avatar || reportPet.img || ''
					}
				}
				const cached = getCachedPets()
				if (cached.length) apply(cached)
				fetchPets().then(apply)
			},
			/** 兼容接口返回中文类型或按语言翻译后的类型（对齐 PetPlusU） */
			isMedicineType(medicine, zhKey) {
				const type = medicine && medicine.type
				if (!type) return false
				return type === zhKey || type === this.t(zhKey)
			},
			onOtherPopChange(e) {
				if (e && e.show === false) this.showOtherDignosis = false
			},
			typeFormat(type) {
				let sign = this.signsOptions.find(item => item.id == type)
				return sign?.name || ''
			},
			getSimilarColor(hexColor, variation = 30) {
				// 移除 # 号并确保是6位十六进制
				hexColor = hexColor.replace('#', '');
				if (hexColor.length === 3) {
					hexColor = hexColor.split('').map(char => char + char).join('');
				}

				// 解析RGB值
				const r = parseInt(hexColor.substring(0, 2), 16);
				const g = parseInt(hexColor.substring(2, 4), 16);
				const b = parseInt(hexColor.substring(4, 6), 16);

				// 生成随机变化值（-variation 到 +variation）
				const getRandomVariation = () => Math.floor(Math.random() * (variation * 2 + 1)) - variation;

				// 应用变化并确保值在0-255范围内
				const newR = Math.min(255, Math.max(0, r + getRandomVariation()));
				const newG = Math.min(255, Math.max(0, g + getRandomVariation()));
				const newB = Math.min(255, Math.max(0, b + getRandomVariation()));

				// 转换回十六进制
				const toHex = (num) => {
					const hex = num.toString(16);
					return hex.length === 1 ? '0' + hex : hex;
				};

				return `#${toHex(newR)}${toHex(newG)}${toHex(newB)}`;
			},
			previewPicture(image) {
				uni.previewImage({
					urls: [image]
				})
			},
			dataFormat(timestamp) {
				return formatTimestamp(new Date(timestamp))
			},
			getSex(sex) {
				let sexObj = this.sexlist.find(item => item.type == sex)
				return (sexObj && sexObj.name) ? this.t(sexObj.name) : '-'
			},
			getAge(beginStr) {
				var tmpBirth = {};
				tmpBirth.year = 0;
				tmpBirth.month = 0;
				tmpBirth.day = 0;

				if (beginStr == null || beginStr == '') {
					return;
				}
				var startDate = new Date(beginStr.replace(/-/g, "/"));
				var endDate = new Date();
				//var days = endDate.getTime()-startDate.getTime();
				//var day = parseInt(days/(1000*60*60*24));

				var startYear = startDate.getFullYear();
				var endYear = endDate.getFullYear();
				var startMonth = startDate.getMonth() + 1;
				var endMonth = endDate.getMonth() + 1;
				var startDay = startDate.getDate();
				var endDay = endDate.getDate();
				var allDays = 0;
				//准确的每个月天数数组，判断闰年平年。
				var allDayArr = [];
				//当月计算
				if (startYear == endYear && startMonth == endMonth) {
					tmpBirth.day = endDay - startDay;
					return '0.01';
				}
				//正常计算
				for (var i = startYear; i <= endYear; i++) {
					var currYear = 365
					var yearMonth = 12;
					if (((i % 4 == 0 && i % 100 != 0) || i % 400 == 0)) {
						allDays += 366;
						currYear = 366;
					}
					var currMonth = 1;
					if (i == startYear) {
						currMonth = startMonth;
					}
					if (i == endYear) {
						yearMonth = endMonth;
					}
					//闰年计算
					for (var m = currMonth; m <= yearMonth; m++) {
						var fullDays = 30;

						if (m == 1 || m == 3 || m == 8 || m == 10 || m == 12) {
							fullDays = 31
						} else if (m == 2) {
							if (((i % 4 == 0 && i % 100 != 0) || i % 400 == 0)) {
								fullDays = 29;
							} else {
								fullDays = 28;
							}
						}
						var dayObj = {
							fullDays: fullDays,
							currDays: fullDays
						};
						if (m == startMonth && i == startYear) {
							dayObj = {
								fullDays: fullDays,
								currDays: fullDays - startDay
							};
						} else
						if (m == endMonth && i == endYear) {
							dayObj = {
								fullDays: fullDays,
								currDays: endDay
							};
						}
						allDayArr.push(dayObj);
					}
				}

				if (allDayArr.length == 1) {
					tmpBirth.day = allDayArr[0].currDays;
				} else
				if (allDayArr.length == 2) {
					var d1 = allDayArr[0].currDays;
					var d2 = allDayArr[1].currDays;
					//月份天数浮动因子决定准确性
					var cfDay = allDayArr[0].fullDays > allDayArr[allDayArr.length - 1].fullDays ? allDayArr[allDayArr
						.length - 1].fullDays : allDayArr[0].fullDays;
					if ((d1 + d2) >= cfDay) {
						tmpBirth.day = (d1 + d2) - cfDay;
						tmpBirth.month += 1;
					} else {
						tmpBirth.day = d1 + d2;
					}
				} else {
					var d1 = allDayArr[0].currDays;
					var d2 = allDayArr[allDayArr.length - 1].currDays;
					var sumFullDay = 0;
					for (var i = 0; i < allDayArr.length; i++) {
						sumFullDay += allDayArr[i].fullDays;
					}
					//var cfDay = sumFullDay/allDayArr.length;//
					//var cfDay = allDayArr[0].fullDays;
					//月份天数浮动因子决定准确性
					var cfDay = allDayArr[0].fullDays > allDayArr[allDayArr.length - 1].fullDays ? allDayArr[allDayArr
						.length - 1].fullDays : allDayArr[0].fullDays;
					if ((d1 + d2) >= cfDay) {
						tmpBirth.day = (d1 + d2) - cfDay;
						tmpBirth.month += 1;
					} else {
						tmpBirth.day = d1 +
							d2; //-(allDayArr[allDayArr.length-1].fullDays-allDayArr[allDayArr.length-2].fullDays);
					}
					tmpBirth.month += allDayArr.length - 2;

					if (tmpBirth.month >= 12) {
						tmpBirth.year += Math.floor(tmpBirth.month / 12);
						tmpBirth.month = tmpBirth.month - (tmpBirth.year * 12);
					}
				}
				var zj_year = this.t(' 岁')
				var zj_month = this.t(' 月')

				if (tmpBirth.year > 0) {
					return tmpBirth.year + zj_year;
				} else {
					return tmpBirth.month + zj_month;
				}
			},
		}
	}
</script>

<style lang="scss">
	page {
		background: #F5FAFD;
	}

	.mainView {
		width: 100%;
		padding: 20rpx;
		box-sizing: border-box;

		.mainTitle1 {
			display: block;
			font-weight: 700;
			font-size: 48rpx;
			margin-bottom: 10rpx;
			padding: 0 20rpx;
		}

		.mainTitle2 {
			display: block;
			font-weight: 500;
			font-size: 28rpx;
			margin-bottom: 20rpx;
			color: #666666;
			padding: 0 20rpx;

		}

		.reportInfo {
			width: 100%;
			border-radius: 20rpx;
			background-color: #FFFFFF;
			padding: 30rpx 20rpx;
			box-sizing: border-box;
			margin-bottom: 20rpx;

			.infoView {
				width: 100%;
				display: flex;
				flex-direction: row;
				align-items: center;
				justify-content: space-between;

				.info {
					width: 60%;
					display: flex;
					flex-direction: column;
					align-items: flex-start;

					.title {
						position: relative;

						.text {
							display: block;
							font-weight: 700;
							font-size: 48rpx;
							opacity: 0;
						}

						.text1 {
							display: block;
							font-weight: 700;
							font-size: 48rpx;
							z-index: 20;
							position: absolute;
							left: 0;
							top: 0;
						}

						.underLine {
							z-index: 10;
							position: absolute;
							left: 0;
							bottom: 0;
							width: 100%;
							height: 20rpx;
							border-radius: 10rpx;
							background: linear-gradient(90deg, #B8E6FF, #FFFFFF00);
						}
					}

					.similarity {
						margin-top: 20rpx;
						font-size: 28rpx;

						.num {
							color: #1EB3FF;
						}
					}
				}

				.uploadImg {
					flex-shrink: 0;
					width: 140rpx;
					height: 140rpx;
					border-radius: 50%;
					margin-right: 30rpx;
				}
			}

			.content {
				margin-top: 30rpx;
				width: 100%;
				border-radius: 20rpx;
				background-color: #B8E6FF66;
				padding: 20rpx;
				box-sizing: border-box;
				font-weight: 500;
				font-size: 24rpx;
			}
		}

		.resultView {
			width: 100%;
			border-radius: 20rpx;
			background-color: #FFFFFF;
			padding: 30rpx 20rpx;
			box-sizing: border-box;
			margin-bottom: 20rpx;

			.chartView {
				display: flex;
				align-items: center;

				.chart {
					width: 50%;
					display: flex;
					align-items: center;
					justify-content: center;
				}

				.resultList {
					width: 50%;
					display: flex;
					flex-direction: column;

					.resultItem {
						margin: 20rpx 0;
						display: flex;
						flex-direction: row;
						align-items: center;

						&~.resultItem {
							.pct {
								opacity: 0.6;
							}

							.breed {
								opacity: 0.6;
							}
						}

						.color {
							width: 20rpx;
							height: 20rpx;
							border-radius: 50%;
							margin-right: 20rpx;
						}

						.pct {
							width: 30%;
							font-size: 28rpx;
							color: #1EB3FF;
						}

						.breed {
							font-size: 28rpx;
						}
					}
				}
			}

			.reasonsView {
				display: flex;
				flex-direction: column;
				width: 100%;
				border-radius: 20rpx;
				background-color: #B8E6FF66;
				padding: 20rpx;
				box-sizing: border-box;
				margin-top: 20rpx;

				.title {
					font-weight: 700;
					font-size: 28rpx;
				}

				.reasonContent {
					font-weight: 500;
					font-size: 24rpx;
					margin-top: 14rpx;
				}
			}

			.tipView {
				margin-top: 10rpx;

				.icon {
					display: inline-block;
					margin-top: 6rpx;
					margin-right: 10rpx;
				}

				.tip {
					display: inline;
					font-weight: 500;
					font-size: 22rpx;
				}
			}
		}

		.adviceView {
			width: 100%;
			border-radius: 20rpx;
			background-color: #FFFFFF;
			padding: 30rpx 20rpx;
			box-sizing: border-box;
			margin-bottom: 20rpx;

			.title {
				font-weight: 700;
				font-size: 28rpx;
			}

			.tabsList {
				width: 100%;
				margin-top: 20rpx;
				display: flex;
				flex-direction: row;
				overflow-x: scroll;

				.tabItem {
					padding: 0 20rpx;
					height: 48rpx;
					border-radius: 24rpx;
					font-weight: 500;
					font-size: 24rpx;
					line-height: 48rpx;
					white-space: nowrap;
					background-color: #f1f1f1;

					&~.tabItem {
						margin-left: 20rpx;
					}
				}

				.active {
					color: #1EB3FF;
					background-color: #B8E6FF66;
				}
			}

			.adviceContent {
				display: flex;
				flex-direction: column;
				width: 100%;
				border-radius: 20rpx;
				background-color: #B8E6FF66;
				padding: 30rpx 20rpx;
				box-sizing: border-box;
				margin-top: 20rpx;

				.text1 {
					font-weight: 500;
					font-size: 24rpx;
					margin-top: 28rpx;
				}

				.text2 {
					font-weight: 500;
					font-size: 24rpx;
				}
			}
		}

		.recgView {
			width: 100%;
			border-radius: 20rpx;
			background-color: #FFFFFF;
			padding: 30rpx 20rpx;
			box-sizing: border-box;
			margin-bottom: 20rpx;

			.title {
				font-weight: 700;
				font-size: 28rpx;
			}

			.recgItem {
				display: flex;
				flex-direction: row;
				margin-top: 60rpx;

				&~.recgItem {
					margin-top: 30rpx;
				}

				.label {
					width: 35%;
					flex-shrink: 0;
					font-weight: 500;
					font-size: 24rpx;
				}

				.value {
					width: 65%;
					flex-shrink: 0;
					font-weight: 500;
					font-size: 24rpx;
				}
			}
		}

		.reportData {
			width: 100%;
			border-radius: 20rpx;
			background-color: #FFFFFF;
			padding: 30rpx 20rpx;
			box-sizing: border-box;
			margin-bottom: 20rpx;

			.title {
				font-weight: 700;
				font-size: 28rpx;
			}

			.infoItem {
				display: flex;
				flex-direction: row;
				margin-top: 30rpx;

				.label {
					width: 35%;
					flex-shrink: 0;
					font-weight: 500;
					font-size: 24rpx;
				}

				.value {
					width: 65%;
					flex-shrink: 0;
					font-weight: 500;
					font-size: 24rpx;
				}
			}
		}

		.reportView {
			width: 100%;
			border-radius: 20rpx;
			background-color: #B8E6FF33;
			padding: 30rpx 20rpx;
			box-sizing: border-box;
			margin-bottom: 20rpx;
			border: 2rpx solid #FFFFFF;

			.title {
				display: block;
				font-weight: 700;
				font-size: 36rpx;
				margin-bottom: 20rpx;
			}
		}

		.reportInfoHealth {
			width: 100%;
			border-radius: 20rpx;
			background-color: #FFFFFF;
			padding: 30rpx 20rpx;
			box-sizing: border-box;
			margin-bottom: 20rpx;
			display: flex;
			flex-direction: column;
			align-items: flex-start;

			.title {
				position: relative;

				.text {
					display: block;
					font-weight: 700;
					font-size: 48rpx;
					opacity: 0;
				}

				.text1 {
					display: block;
					font-weight: 700;
					font-size: 48rpx;
					z-index: 20;
					position: absolute;
					left: 0;
					top: 0
				}

				.underLine {
					z-index: 10;
					position: absolute;
					left: 0;
					bottom: 0;
					width: 100%;
					height: 20rpx;
					border-radius: 10rpx;
					background: linear-gradient(90deg, #B8E6FF, #FFFFFF00);
				}
			}

			.levelText {
				margin-top: 20rpx;
				font-size: 28rpx;

				.num {
					color: #1EB3FF;
				}
			}

			.infoText {
				margin-top: 30rpx;
				font-size: 28rpx;
				color: #666666;
			}
		}

		.recgHealth {
			width: 100%;
			border-radius: 20rpx;
			background-color: #FFFFFF;
			padding: 30rpx 20rpx;
			box-sizing: border-box;
			margin-bottom: 20rpx;

			.title {
				font-weight: 700;
				font-size: 28rpx;
			}

			.recgItem {
				display: flex;
				flex-direction: row;
				margin-top: 30rpx;

				.label {
					width: 35%;
					flex-shrink: 0;
					font-weight: 500;
					font-size: 24rpx;
					color: #666666;
				}

				.value {
					width: 65%;
					flex-shrink: 0;
					font-weight: 500;
					font-size: 24rpx;
				}
			}
		}

		.suggestHealth {
			width: 100%;
			border-radius: 20rpx;
			background-color: #FFFFFF;
			padding: 30rpx 20rpx;
			box-sizing: border-box;
			margin-bottom: 20rpx;

			.title {
				font-weight: 700;
				font-size: 28rpx;
			}

			.guideItem {
				display: flex;
				flex-direction: column;
				margin-top: 30rpx;

				.name {
					font-weight: 700;
					font-size: 24rpx;
				}

				.desc {
					font-weight: 500;
					font-size: 24rpx;
				}
			}
		}

		.reportInfoUnhealth {
			width: 100%;
			border-radius: 20rpx;
			background-color: #FFFFFF;
			padding: 30rpx 20rpx;
			box-sizing: border-box;
			margin-bottom: 20rpx;
			display: flex;
			flex-direction: row;
			justify-content: space-between;

			.riskList {
				width: 60%;
				flex-shrink: 0;
				display: flex;
				flex-direction: column;

				.riskItem {
					display: flex;
					flex-direction: column;

					&~.riskItem {
						margin-top: 30rpx;

						.dataView {
							.name {
								font-size: 26rpx;
							}

							.risk {
								font-size: 30rpx;
							}
						}
					}

					.dataView {
						display: inline-block;
						margin-bottom: 20rpx;

						.name {
							font-weight: 700;
							font-size: 30rpx;
							margin-right: 20rpx;
						}

						.risk {
							font-weight: 700;
							font-size: 36rpx;
							color: #1EB3FF;
						}
					}
				}
			}

			.uploadImg {
				flex-shrink: 0;
				width: 100rpx;
				height: 100rpx;
				border-radius: 50%;
				margin-right: 30rpx;
			}
		}

		.recgViewUnhealth {
			width: 100%;
			border-radius: 20rpx;
			background-color: #FFFFFF;
			padding: 30rpx 20rpx;
			box-sizing: border-box;
			margin-bottom: 20rpx;

			.title {
				font-weight: 700;
				font-size: 28rpx;
			}

			.tabView {
				width: 100%;
				height: 70rpx;
				border-radius: 16rpx;
				background: #B8E6FF;
				display: flex;
				flex-direction: row;
				align-items: center;
				gap: 10rpx;
				padding: 10rpx;
				box-sizing: border-box;
				margin-top: 20rpx;

				.tabItem {
					width: 50%;
					height: 100%;
					display: flex;
					align-items: center;
					justify-content: center;
					border-radius: 12rpx;
				}

				.active {
					background-color: #1EB3FF;
					color: #FFFFFF;
				}
			}

			.recgList {
				display: flex;
				flex-direction: column;

				.recgItem {
					display: flex;
					flex-direction: row;
					margin-top: 30rpx;

					.label {
						width: 35%;
						flex-shrink: 0;
						font-weight: 500;
						font-size: 24rpx;
						color: #666666;
					}

					.value {
						width: 65%;
						flex-shrink: 0;
						font-weight: 500;
						font-size: 24rpx;
					}
				}
			}
		}

		.diseaseUnhealth {
			width: 100%;
			border-radius: 20rpx;
			background-color: #FFFFFF;
			padding: 30rpx 20rpx;
			box-sizing: border-box;
			margin-bottom: 20rpx;

			.title {
				font-weight: 700;
				font-size: 28rpx;
			}

			.tabsList {
				width: 100%;
				margin-top: 20rpx;
				display: flex;
				flex-direction: row;
				overflow-x: scroll;

				.tabItem {
					padding: 0 20rpx;
					height: 48rpx;
					border-radius: 24rpx;
					font-weight: 500;
					font-size: 24rpx;
					line-height: 48rpx;
					white-space: nowrap;
					background-color: #f1f1f1;

					&~.tabItem {
						margin-left: 20rpx;
					}
				}

				.active {
					color: #1EB3FF;
					background-color: #B8E6FF66;
				}
			}

			.diseaseContent {
				display: flex;
				flex-direction: column;
				width: 100%;
				border-radius: 20rpx;
				background-color: #B8E6FF66;
				padding: 30rpx 20rpx;
				box-sizing: border-box;
				margin-top: 20rpx;

				.contentItem {
					display: flex;
					flex-direction: column;

					&~.contentItem {
						margin-top: 20rpx;
					}

					.title {
						font-weight: 700;
						font-size: 24rpx;
					}

					.content {
						font-weight: 500;
						font-size: 24rpx;
					}
				}
			}
		}

		.suggestUnhealth {
			width: 100%;
			border-radius: 20rpx;
			background-color: #FFFFFF;
			padding: 30rpx 20rpx;
			box-sizing: border-box;
			margin-bottom: 20rpx;
			display: flex;
			flex-direction: column;

			.title {
				font-weight: 700;
				font-size: 28rpx;
			}

			.summary {
				margin-top: 20rpx;
				font-weight: 500;
				font-size: 28rpx;
			}

			.medicineList {
				margin-top: 20rpx;
				display: flex;
				flex-direction: column;

				.medicineItem {
					width: 100%;
					border-radius: 16rpx;
					background-color: #F3F3F3;
					margin-bottom: 20rpx;
					padding: 20rpx;
					box-sizing: border-box;

					.nameView {
						display: flex;
						align-items: flex-start;
						flex-direction: column;

						.name {
							font-weight: 700;
							font-size: 32rpx
						}

						.duration {
							color: #1EB3FF;
							background-color: #B8E6FF66;
							padding: 0 20rpx;
							height: 48rpx;
							border-radius: 16rpx;
							font-weight: 500;
							font-size: 24rpx;
							line-height: 48rpx;
							margin-top: 10rpx;
						}
					}

					.infoView {
						margin-top: 20rpx;

						.text {
							font-weight: 500;
							font-size: 24rpx;
							color: #666666;
						}
					}

					.additional {
						margin-top: 20rpx;
						display: flex;
						flex-direction: row;
						align-items: flex-start;

						.medicineView {
							flex-shrink: 0;
							width: 100rpx;
							height: 100rpx;
							background-color: #FFFFFF;
							border-radius: 12rpx;
							display: flex;
							align-items: center;
							justify-content: center;
							margin-left: 10rpx;
							margin-right: 20rpx;

							.medicineImage {
								width: 80rpx;
							}
						}


						.text {
							flex-grow: 1;
							font-weight: 500;
							font-size: 28rpx
						}
					}
				}
			}

			.guide {
				margin-top: 20rpx;
				width: 100%;
				padding: 20rpx;
				border-radius: 20rpx;
				box-sizing: border-box;
				background-color: #B8E6FF66;

				.guideItem {
					display: flex;
					flex-direction: column;
					margin-top: 30rpx;

					.name {
						font-weight: 700;
						font-size: 24rpx;
					}

					.desc {
						font-weight: 500;
						font-size: 24rpx;
					}
				}
			}

			.monitoringView {
				margin-top: 20rpx;
				width: 100%;
				padding: 20rpx;
				border-radius: 20rpx;
				box-sizing: border-box;
				background-color: #B8E6FF66;

				.content {
					margin-top: 20rpx;
					display: block;
					font-weight: 500;
					font-size: 24rpx;
				}
			}
		}

		.emotionReport {
			width: 100%;
			border-radius: 20rpx;
			background-color: #FFFFFF;
			padding: 30rpx 20rpx;
			box-sizing: border-box;
			margin-bottom: 20rpx;
			display: flex;
			flex-direction: column;
			align-items: flex-start;

			.title {
				position: relative;

				.text {
					display: block;
					font-weight: 700;
					font-size: 48rpx;
					opacity: 0;
				}

				.text1 {
					display: block;
					font-weight: 700;
					font-size: 48rpx;
					z-index: 20;
					position: absolute;
					left: 0;
					top: 0
				}

				.underLine {
					z-index: 10;
					position: absolute;
					left: 0;
					bottom: 0;
					width: 100%;
					height: 20rpx;
					border-radius: 10rpx;
					background: linear-gradient(90deg, #B8E6FF, #FFFFFF00);
				}
			}

			.result {
				margin-top: 20rpx;
				font-weight: 500;
				font-size: 28rpx;
			}

			.advice {
				width: 100%;
				border-radius: 20rpx;
				background-color: #F2F2F2;
				padding: 20rpx;
				box-sizing: border-box;
				margin-top: 20rpx;
				font-weight: 500;
				font-size: 24rpx;
				color: #666666;
			}
		}

		.emotionProb {
			width: 100%;
			border-radius: 20rpx;
			background-color: #FFFFFF;
			padding: 30rpx 20rpx;
			box-sizing: border-box;
			margin-bottom: 20rpx;

			.probView {
				width: 100%;
				display: flex;
				flex-direction: row;
				align-items: center;
				justify-content: space-between;
				padding: 16rpx 0;

				.uploadImg {
					flex-shrink: 0;
					width: 260rpx;
					height: 260rpx;
					border-radius: 50%;
				}

				.leftProb,
				.rightProb {
					width: 180rpx;
					height: 280rpx;
					display: flex;
					flex-direction: column;
					justify-content: space-between;

					.probItem {
						width: 100%;
						border-radius: 20rpx;
						padding: 12rpx 20rpx;
						box-sizing: border-box;
						display: flex;
						flex-direction: column;
						gap: 8rpx;

						.pct {
							font-weight: 700;
							font-size: 34rpx;
						}

						.part {
							font-weight: 500;
							font-size: 24rpx;
							color: #666666;
						}
					}
				}

				.leftProb {
					.probItem {
						background: linear-gradient(90deg, #F2F2F2, #FFFFFF);
					}
				}

				.rightProb {
					.probItem {
						background: linear-gradient(-90deg, #F2F2F2, #FFFFFF);
					}
				}
			}

			.reasonsView {
				width: 100%;
				border-radius: 20rpx;
				background-color: #B8E6FF33;
				padding: 30rpx 20rpx;
				box-sizing: border-box;
				margin-top: 20rpx;
				display: flex;
				flex-direction: column;

				.title {
					font-weight: 700;
					font-size: 24rpx;
				}

				.reason {
					margin-top: 16rpx;
					font-weight: 500;
					font-size: 24rpx;
				}
			}
		}

		.emotionRecg {
			width: 100%;
			border-radius: 20rpx;
			background-color: #FFFFFF;
			padding: 30rpx 20rpx;
			box-sizing: border-box;
			margin-bottom: 20rpx;

			.title {
				font-weight: 700;
				font-size: 28rpx;
			}

			.recgList {
				display: flex;
				flex-direction: column;

				.recgItem {
					display: flex;
					flex-direction: row;
					margin-top: 30rpx;

					.label {
						width: 35%;
						flex-shrink: 0;
						font-weight: 500;
						font-size: 24rpx;
						color: #666666;
					}

					.value {
						width: 65%;
						flex-shrink: 0;
						font-weight: 500;
						font-size: 24rpx;
					}
				}
			}
		}

		.emotionAdvice {
			width: 100%;
			border-radius: 20rpx;
			background-color: #FFFFFF;
			padding: 30rpx 20rpx;
			box-sizing: border-box;
			margin-bottom: 20rpx;

			.title {
				font-weight: 700;
				font-size: 28rpx;
			}

			.guideItem {
				display: flex;
				flex-direction: column;
				margin-top: 30rpx;

				.title {
					font-weight: 700;
					font-size: 24rpx;
				}

				.desc {
					font-weight: 500;
					font-size: 24rpx;
				}
			}
		}

		.petInfoView {
			display: flex;
			align-items: center;
			margin-bottom: 20rpx;

			.avatar {
				width: 100rpx;
				height: 100rpx;
				border-radius: 50%;
				border: 10rpx solid #1EB3FF33;
				margin-right: 20rpx;
			}

			.infoView {
				display: flex;
				flex-direction: column;
				font-weight: 600;
				font-size: 30rpx;
				color: #1A2B3A;
			}
		}

		.sessionReportView {
			width: 100%;
			border-radius: 20rpx;
			background-color: #FFFFFF;
			padding: 30rpx 20rpx;
			box-sizing: border-box;
			margin-bottom: 20rpx;

			.line {
				width: 100%;
				height: 2rpx;
				background-color: #EFEFEF;
				margin: 30rpx 0;
			}

			.infoView {
				display: flex;
				flex-direction: column;

				.infoItem {
					&~.infoItem {
						margin-top: 20rpx;
					}

					display: flex;
					flex-direction: row;
					justify-content: space-between;
					.label {
						flex-shrink: 0;
						width: 30%;
						font-size: 28rpx;
					}

					.value {
						flex-shrink: 0;
						width: 70%;
						text-align: right;
						font-size: 28rpx;
					}
				}
			}
		}

		.sessionDiagnosisView {
			width: 100%;
			border-radius: 20rpx;
			background-color: #FFFFFF;
			padding: 30rpx 20rpx;
			box-sizing: border-box;
			margin-bottom: 20rpx;

			.topView {
				width: 100%;
				display: flex;
				align-items: center;
				justify-content: space-between;
				margin-bottom: 20rpx;

				.probability_level {
					font-weight: 600;
					font-size: 32rpx;
					color: #FD4746;
				}
			}

			.suspected {
				position: relative;
				margin-bottom: 30rpx;

				.text {
					display: block;
					font-weight: 700;
					font-size: 40rpx;
					opacity: 0;
				}

				.text1 {
					display: block;
					font-weight: 700;
					font-size: 40rpx;
					z-index: 20;
					position: absolute;
					left: 0;
					top: 0
				}

				.underLine {
					z-index: 10;
					position: absolute;
					left: 0;
					bottom: 0;
					width: 100%;
					height: 20rpx;
					border-radius: 10rpx;
					background: linear-gradient(90deg, #B8E6FF, #FFFFFF00);
				}
			}

			.description {
				font-weight: 500;
				font-size: 28rpx;
				display: block;
				margin-bottom: 30rpx;
			}

			.severity {
				width: 100%;
				display: flex;
				justify-content: space-around;

				.severityItem {
					display: flex;
					flex-direction: column;
					align-items: center;

					.color {
						width: 130rpx;
						height: 20rpx;
						border-radius: 10rpx;
						margin: 10rpx 0;
					}

					.text {
						font-weight: 500;
						font-size: 24rpx;
					}
				}
			}
		}

		.sessionResultView {
			width: 100%;
			border-radius: 20rpx;
			background-color: #FFFFFF;
			padding: 30rpx 20rpx;
			box-sizing: border-box;
			margin-bottom: 20rpx;

			.title {
				font-weight: 700;
				font-size: 32rpx;
			}

			.resultList {
				width: 100%;
				margin-top: 20rpx;
				display: flex;
				align-items: center;
				justify-content: space-between;

				.resultItem {
					width: 300rpx;
					height: 80rpx;
					border-radius: 20rpx;
					display: flex;
					align-items: center;
					justify-content: center;

					.text {
						position: relative;
						font-weight: 600;
						font-size: 30rpx;
						color: #A5A8AD;
					}
				}

				.active {
					background-color: #1EB3FF;

					.text {
						color: #ffffff;
					}
				}
			}

			.imageView {
				width: 100%;
				height: 540rpx;
				display: flex;
				align-items: center;
				justify-content: center;
				position: relative;

				.image {
					width: 320px;
					height: 240px;
					z-index: 10;
				}
				.tagView {
					position: absolute;
					z-index: 20;
					height: 60rpx;
					padding: 0 20rpx;
					border-radius: 30rpx;
					display: flex;
					align-items: center;
					justify-content: center;
					background-color: #F7F6F9;
					.circle {
						width: 22rpx;
						height: 22rpx;
						border-radius: 50%;
						border: 4rpx solid #E6E8EA; 
					}
					.text {
						margin-left: 10rpx;
						font-weight: 600;
						font-size: 22rpx;
					}
				}
				.active {
					background-color: #FFF0EE;
				}
			}

			.descriptionView {
				width: 100%;
				border-radius: 20rpx;
				background-color: #B8E6FF33;
				padding: 30rpx 20rpx;
				box-sizing: border-box;
				margin-top: 20rpx;
				display: flex;
				flex-direction: column;

				.title {
					font-weight: 700;
					font-size: 28rpx;
				}

				.description {
					margin-top: 16rpx;
					font-weight: 500;
					font-size: 24rpx;
				}
			}
		}

		.sessionAdviceView {
			width: 100%;
			border-radius: 20rpx;
			background-color: #FFFFFF;
			padding: 30rpx 20rpx;
			box-sizing: border-box;
			margin-bottom: 20rpx;

			.title {
				font-weight: 700;
				font-size: 32rpx;
			}

			.adviceList {
				width: 100%;
				margin-top: 20rpx;
				display: flex;
				align-items: center;
				justify-content: space-between;

				.adviceItem {
					width: 300rpx;
					height: 80rpx;
					border-radius: 20rpx;
					display: flex;
					align-items: center;
					justify-content: center;

					.text {
						position: relative;
						font-weight: 600;
						font-size: 30rpx;
						color: #A5A8AD;
					}
				}

				.active {
					background-color: #1EB3FF;

					.text {
						color: #ffffff;
					}
				}
			}

			.keyPointView {
				width: 100%;
				border-radius: 20rpx;
				background-color: #1EB3FF;
				padding: 30rpx 20rpx;
				box-sizing: border-box;
				margin-top: 20rpx;
				color: #ffffff;
			}

			.medicineList {
				margin-top: 20rpx;
				display: flex;
				flex-direction: column;

				.medicineItem {
					width: 100%;
					border-radius: 16rpx;
					background-color: #F3F3F3;
					margin-bottom: 20rpx;
					padding: 20rpx;
					box-sizing: border-box;

					.nameView {
						display: flex;
						align-items: flex-start;
						flex-direction: column;

						.name {
							font-weight: 700;
							font-size: 32rpx
						}

						.duration {
							color: #1EB3FF;
							background-color: #B8E6FF66;
							padding: 0 20rpx;
							height: 48rpx;
							border-radius: 16rpx;
							font-weight: 500;
							font-size: 24rpx;
							line-height: 48rpx;
							margin-top: 10rpx;
						}
					}

					.infoView {
						margin-top: 20rpx;

						.text {
							font-weight: 500;
							font-size: 24rpx;
							color: #666666;
						}
					}

					.additional {
						margin-top: 20rpx;
						display: flex;
						flex-direction: row;
						align-items: flex-start;

						.medicineView {
							flex-shrink: 0;
							width: 100rpx;
							height: 100rpx;
							background-color: #FFFFFF;
							border-radius: 12rpx;
							display: flex;
							align-items: center;
							justify-content: center;
							margin-left: 10rpx;
							margin-right: 20rpx;

							.medicineImage {
								width: 80rpx;
							}
						}


						.text {
							flex-grow: 1;
							font-weight: 500;
							font-size: 28rpx
						}
					}
				}
			}

			.checkPointView {
				width: 100%;
				border-radius: 20rpx;
				background-color: #B8E6FF33;
				padding: 30rpx 20rpx;
				box-sizing: border-box;
				margin-top: 20rpx;
				display: flex;
				flex-direction: column;

				.title {
					font-weight: 700;
					font-size: 28rpx;
				}

				.content {
					margin-top: 16rpx;
					font-weight: 500;
					font-size: 24rpx;
				}
			}
		}

		.sessionSupplementsView {
			width: 100%;
			border-radius: 20rpx;
			background-color: #FFFFFF;
			padding: 30rpx 20rpx;
			box-sizing: border-box;
			margin-bottom: 20rpx;

			.title {
				font-weight: 700;
				font-size: 32rpx;
			}

			.medicineList {
				margin-top: 20rpx;
				display: flex;
				flex-direction: column;

				.medicineItem {
					width: 100%;
					border-radius: 16rpx;
					background-color: #F3F3F3;
					margin-bottom: 20rpx;
					padding: 20rpx;
					box-sizing: border-box;

					.nameView {
						display: flex;
						align-items: flex-start;
						flex-direction: column;

						.name {
							font-weight: 700;
							font-size: 32rpx
						}

						.duration {
							color: #1EB3FF;
							background-color: #B8E6FF66;
							padding: 0 20rpx;
							height: 48rpx;
							border-radius: 16rpx;
							font-weight: 500;
							font-size: 24rpx;
							line-height: 48rpx;
							margin-top: 10rpx;
						}
					}

					.infoView {
						.text {
							font-weight: 500;
							font-size: 24rpx;
							color: #666666;
						}
					}

					.additional {
						margin-top: 20rpx;
						display: flex;
						flex-direction: row;
						align-items: flex-start;

						.medicineView {
							flex-shrink: 0;
							width: 100rpx;
							height: 100rpx;
							background-color: #FFFFFF;
							border-radius: 12rpx;
							display: flex;
							align-items: center;
							justify-content: center;
							margin-left: 10rpx;
							margin-right: 20rpx;

							.medicineImage {
								width: 80rpx;
							}
						}


						.text {
							flex-grow: 1;
							font-weight: 500;
							font-size: 28rpx
						}
					}
				}
			}
		}

		.sessionCheckView {
			width: 100%;
			border-radius: 20rpx;
			background-color: #FFFFFF;
			padding: 30rpx 20rpx;
			box-sizing: border-box;
			margin-bottom: 20rpx;

			.title {
				font-weight: 700;
				font-size: 32rpx;
			}

			.EssentialCheckItems {
				width: 100%;
				border-radius: 20rpx;
				background-color: #B8E6FF33;
				padding: 30rpx 20rpx;
				box-sizing: border-box;
				margin-top: 20rpx;
				display: flex;
				flex-direction: column;

				.title {
					font-weight: 700;
					font-size: 28rpx;
				}

				.content {
					margin-top: 16rpx;
					font-weight: 500;
					font-size: 24rpx;
				}
			}

			.RecommendCheckItems {
				width: 100%;
				border-radius: 20rpx;
				background-color: #F3F3F3;
				padding: 30rpx 20rpx;
				box-sizing: border-box;
				margin-top: 20rpx;
				display: flex;
				flex-direction: column;

				.title {
					font-weight: 700;
					font-size: 28rpx;
				}

				.content {
					margin-top: 16rpx;
					font-weight: 500;
					font-size: 24rpx;
				}
			}

			.tips {
				display: block;
				margin-top: 20rpx;
				font-weight: 500;
				font-size: 22rpx;
			}
		}

		.sessionOrderView {
			width: 100%;
			border-radius: 20rpx;
			background-color: #FFFFFF;
			padding: 30rpx 20rpx;
			box-sizing: border-box;
			margin-bottom: 20rpx;

			.title {
				font-weight: 700;
				font-size: 32rpx;
			}

			.content {
				width: 100%;
				border-radius: 20rpx;
				background-color: #B8E6FF33;
				padding: 30rpx 20rpx;
				box-sizing: border-box;
				margin-top: 20rpx;
				display: flex;
				flex-direction: column;

				.text {
					&~.text {
						margin-top: 30rpx;
					}

					font-weight: 500;
					font-size: 24rpx;
				}
			}
		}

	}

	.loading-wrap {
		padding: 120rpx 0;
		display: flex;
		align-items: center;
		justify-content: center;
		&__text {
			font-size: 28rpx;
			color: #8AA0B2;
		}
	}
	.progress {
		width: 100%;
		height: 12rpx;
		border-radius: 12rpx;
		background: #EEF5FA;
		overflow: hidden;
		&__bar {
			height: 100%;
			background: #1EB3FF;
			border-radius: 12rpx;
		}
	}
	.badge {
		position: absolute;
		top: -10rpx;
		right: -28rpx;
		min-width: 28rpx;
		height: 28rpx;
		padding: 0 8rpx;
		border-radius: 28rpx;
		background: #FF6908;
		color: #fff;
		font-size: 18rpx;
		line-height: 28rpx;
		text-align: center;
	}
	.other-risk {
		display: flex;
		align-items: center;
		gap: 8rpx;
		color: #FF6908;
		font-size: 28rpx;
	}
	.recordDetail {
		min-height: 100vh;
		background: #F5FAFD;
	}

</style>