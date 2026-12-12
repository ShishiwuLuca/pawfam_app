import { requests } from './http.js'
import { getAiLang } from '@/locale/index.js'

export function recognition(query) {
	return aiRequest('/api/ai/recognition', query, 'get')
}

export function getReport(query) {
	return aiRequest('/api/ai/getReport', query, 'get')
}

/** 报告超时 / 问诊中途退出：按原路退费（幂等） */
export function abandonFee(query) {
	return aiRequest('/api/ai/abandonFee', query, 'post')
}

export function getReportList(query) {
	return aiRequest('/api/ai/getRecognitionList', query, 'get')
}

export function createPetProfile(query) {
	return aiRequest('/api/aiConsultation/createPetProfile', query, 'post')
}

export function getPreQuestions(query) {
	return aiRequest('/api/aiConsultation/getPreQuestions', query, 'get')
}

export function startConsultationSession(query) {
	return aiRequest('/api/aiConsultation/startConsultationSession', query, 'post')
}

export function getReasonInfo(query) {
	return aiRequest('/api/aiConsultation/getReasonInfo', query, 'post')
}

export function getConditionAnalysis(query) {
	return aiRequest('/api/aiConsultation/getConditionAnalysis', query, 'post')
}

export function saveUserAnswer(query) {
	return aiRequest('/api/aiConsultation/saveUserAnswer', query, 'post')
}

export function ifContinueAsk(query) {
	return aiRequest('/api/aiConsultation/ifContinueAsk', query, 'post')
}

export function ifNeedImage(query) {
	return aiRequest('/api/aiConsultation/ifNeedImage', query, 'post')
}

export function getSummary(query) {
	return aiRequest('/api/aiConsultation/getSummary', query, 'post')
}

export function generateReport(query) {
	return aiRequest('/api/aiConsultation/generateReport', query, 'post')
}

export function getPicResult(query) {
	return aiRequest('/api/aiConsultation/getPicResult', query, 'post')
}

export function getSessionDetail(query) {
	return aiRequest('/api/AiConsultation/getSessionDetail', query, 'get')
}

/** 后端有时会把调试日志拼在 JSON 前面，尽量抠出真正的业务 JSON */
function parseResponseBody(body) {
	if (body == null || typeof body === 'object') return body
	if (typeof body !== 'string') return body
	const text = body.trim()
	if (!text) return body
	try {
		return JSON.parse(text)
	} catch (e) {}
	const markers = ['{"code"', '{"success"', '{"data"']
	let idx = -1
	for (let i = 0; i < markers.length; i++) {
		const at = text.lastIndexOf(markers[i])
		if (at > idx) idx = at
	}
	if (idx >= 0) {
		try {
			return JSON.parse(text.slice(idx))
		} catch (e) {}
	}
	return body
}

function aiRequest(url, data, method) {
	return requests(url, data, method, {
		transformData(payload) {
			// 与 PetPlusU 一致：仅中文传 lang=zhcn，其它语言不传（英文链路）
			if (!payload || typeof payload !== 'object') return payload
			const lang = getAiLang()
			if (lang) return { ...payload, lang }
			return payload
		},
		parseBody: parseResponseBody
	})
}
