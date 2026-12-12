import { requests } from '../utils/http.js'

// 宠物
export function addPet(query) {
	return requests('/api/addPet', query, 'post')
}
export function getPetList(query) {
	return requests('/api/getPetList', query, 'get')
}
export function editPet(query) {
	return requests('/api/editPet', query, 'post')
}
export function delPet(query) {
	return requests('/api/delPet', query, 'post')
}
export function getVarietyList(query) {
	return requests('/api/getVarietyList', query, 'get')
}
export function getHealthInfo(query) {
	return requests('/api/getHealthInfo', query, 'get')
}
export function weightList(query) {
	return requests('/api/weightList', query, 'get')
}

// 日程 / 打卡 / 每日一照
export function planList(query) {
	return requests('/api/planList', query, 'get')
}
export function addPlan(query) {
	return requests('/api/addPlan', query, 'post')
}
export function editPlan(query) {
	return requests('/api/editPlan', query, 'post')
}
export function delPlan(query) {
	return requests('/api/delPlan', query, 'post')
}
export function punchCardList(query) {
	return requests('/api/punchCardList', query, 'get')
}
export function punchCard(query) {
	return requests('/api/punchCard', query, 'post')
}
export function punchCardListByDate(query) {
	return requests('/api/punchCardListByDate', query, 'get')
}
export function delPunchCard(query) {
	return requests('/api/delPunchCard', query, 'post')
}
export function dayPhotoList(query) {
	return requests('/api/dayPhotoList', query, 'get')
}
export function addDayPhoto(query) {
	return requests('/api/addDayPhoto', query, 'post')
}
export function delDayPhoto(query) {
	return requests('/api/delDayPhoto', query, 'post')
}

// 项圈设备
export function bindClient(query) {
	return requests('/api/bindClient', query, 'post')
}
export function unBindClient(query) {
	return requests('/api/unBindClient', query, 'post')
}
export function getClientData(query) {
	return requests('/api/getClientData', query, 'get')
}
export function refreshPosition(query) {
	return requests('/api/refreshPosition', query, 'post')
}

// 医生 / 预约
export function applyDoctor(query) {
	return requests('/api/applyDoctor', query, 'post')
}
export function doctorList(query) {
	return requests('/api/doctorList', query, 'get')
}
export function doctorMessageList(query) {
	return requests('/api/doctorMessageList', query, 'get')
}
export function sendDoctorMsg(query) {
	return requests('/api/sendDoctorMsg', query, 'post')
}
export function doctorMessageDel(query) {
	return requests('/api/doctorMessageDel', query, 'post')
}
export function getDoctorMessageList(query) {
	return requests('/api/getDoctorMessageList', query, 'get')
}
export function applyAppointment(query) {
	return requests('/api/applyAppointment', query, 'post')
}
export function appointmentList(query) {
	return requests('/api/appointmentList', query, 'get')
}
export function doctorCalendar(query) {
	return requests('/api/doctorCalendar', query, 'get')
}
export function doctorSetNo(query) {
	return requests('/api/doctorSetNo', query, 'post')
}
export function doctorSwitch(query) {
	return requests('/api/doctorSwitch', query, 'post')
}
export function changeStatus(query) {
	return requests('/api/changeStatus', query, 'post')
}
export function cancelAppointment(query) {
	return requests('/api/cancelAppointment', query, 'post')
}
export function getRtcToken(query) {
	return requests('/api/getRtcToken', query, 'get')
}

// 寄养 / 任务
export function consignmentList(query) {
	return requests('/api/consignmentList', query, 'get')
}
export function applyConsignment(query) {
	return requests('/api/applyConsignment', query, 'post')
}
export function consignmentInfo(query) {
	return requests('/api/consignmentInfo', query, 'get')
}
export function fromConsignmentList(query) {
	return requests('/api/fromConsignmentList', query, 'get')
}
export function toConsignmentList(query) {
	return requests('/api/toConsignmentList', query, 'get')
}
export function delConsignment(query) {
	return requests('/api/delConsignment', query, 'post')
}
export function drawConsignment(query) {
	return requests('/api/drawConsignment', query, 'post')
}
export function cancelConsignmentOrder(query) {
	return requests('/api/cancelConsignmentOrder', query, 'post')
}
export function getConsignmentType(query) {
	return requests('/api/getConsignmentType', query, 'get')
}
export function payConsignmentOrder(query) {
	return requests('/api/payConsignmentOrder', query, 'post')
}
export function confirmConsignmentOrder(query) {
	return requests('/api/confirmConsignmentOrder', query, 'post')
}
export function taskComment(query) {
	return requests('/api/taskComment', query, 'post')
}
export function myTaskComment(query) {
	return requests('/api/myTaskComment', query, 'get')
}

// 保姆
export function sitterInfo(query) {
	return requests('/api/sitterInfo', query, 'get')
}
export function addSitter(query) {
	return requests('/api/addSitter', query, 'post')
}
export function sitterList(query) {
	return requests('/api/sitterList', query, 'get')
}
export function notSitterList(query) {
	return requests('/api/notSitterList', query, 'get')
}
export function sitterCommentList(query) {
	return requests('/api/sitterCommentList', query, 'get')
}
export function createSitterOrder(query) {
	return requests('/api/createSitterOrder', query, 'post')
}
export function sitterOrderList(query) {
	return requests('/api/sitterOrderList', query, 'get')
}
export function userSitterOrderList(query) {
	return requests('/api/userSitterOrderList', query, 'get')
}
export function cancelSitterOrder(query) {
	return requests('/api/cancelSitterOrder', query, 'post')
}
export function endSitterOrder(query) {
	return requests('/api/endSitterOrder', query, 'post')
}
export function commentSitterOrder(query) {
	return requests('/api/commentSitterOrder', query, 'post')
}
export function sitterAffirmOrder(query) {
	return requests('/api/sitterAffirmOrder', query, 'post')
}
export function releaseSitterOrder(query) {
	return requests('/api/releaseSitterOrder', query, 'post')
}
export function grabSitterOrder(query) {
	return requests('/api/grabSitterOrder', query, 'post')
}
export function sitterHallList(query) {
	return requests('/api/sitterHallList', query, 'get')
}
export function remindSitterPay(query) {
	return requests('/api/remindSitterPay', query, 'post')
}
export function completeSitterService(query) {
	return requests('/api/completeSitterService', query, 'post')
}
export function sitterOrderInfo(query) {
	return requests('/api/sitterOrderInfo', query, 'get')
}
export function checkSitterPay(query) {
	return requests('/api/checkSitterPay', query, 'get')
}
