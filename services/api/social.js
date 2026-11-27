import { requests } from '../utils/http.js'

export function articleList(query) {
	return requests('/api/articleList', query, 'get')
}
export function announce(query) {
	return requests('/api/announce', query, 'post')
}
export function announceList(query) {
	return requests('/api/announceList', query, 'get')
}
export function likeList(query) {
	return requests('/api/likeList', query, 'get')
}
export function myMessageList(query) {
	return requests('/api/myMessageList', query, 'get')
}
export function commentList(query) {
	return requests('/api/commentList', query, 'get')
}
export function giveLike(query) {
	return requests('/api/giveLike', query, 'post')
}
export function attentionList(query) {
	return requests('/api/attentionList', query, 'get')
}
export function articleDetail(query) {
	return requests('/api/articleDetail', query, 'get')
}
export function getMessageList(query) {
	return requests('/api/getMessageList', query, 'get')
}
export function sendMsg(query) {
	return requests('/api/sendMsg', query, 'post')
}
export function communityReview(query) {
	return requests('/api/communityReview', query, 'get')
}
export function announceDetail(query) {
	return requests('/api/announceDetail', query, 'get')
}
export function comment(query) {
	return requests('/api/comment', query, 'post')
}
export function attention(query) {
	return requests('/api/attention', query, 'post')
}
export function communityDynamics(query) {
	return requests('/api/communityDynamics', query, 'get')
}
export function fansList(query) {
	return requests('/api/fansList', query, 'get')
}
export function attentionMember(query) {
	return requests('/api/attentionMember', query, 'get')
}
export function othersHome(query) {
	return requests('/api/othersHome', query, 'get')
}
export function articleLike(query) {
	return requests('/api/articleLike', query, 'get')
}
export function searchAttention(query) {
	return requests('/api/searchAttention', query, 'get')
}
export function reportAnnounce(query) {
	return requests('/api/reportAnnounce', query, 'post')
}
export function delAnnounce(query) {
	return requests('/api/delAnnounce', query, 'post')
}
export function likeArticleList(query) {
	return requests('/api/likeArticleList', query, 'get')
}
export function cancelArticleLike(query) {
	return requests('/api/cancelArticleLike', query, 'post')
}
export function delComment(query) {
	return requests('/api/delComment', query, 'post')
}
export function commentArticleList(query) {
	return requests('/api/commentArticleList', query, 'get')
}
export function commentArticle(query) {
	return requests('/api/commentArticle', query, 'post')
}
export function delCommentArticle(query) {
	return requests('/api/delCommentArticle', query, 'post')
}
export function commentReply(query) {
	return requests('/api/commentReply', query, 'post')
}
