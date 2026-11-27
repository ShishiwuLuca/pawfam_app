<template>
	<view class="pie-chart" :style="pieStyle"></view>
</template>

<script>
	export default {
		name: 'pieChart',
		props: {
			data: {
				type: Array,
				default: () => []
			},
			size: {
				type: Number,
				default: 200
			}
		},
		computed: {
			totalValue() {
				return this.data.reduce((sum, item) => sum + Number(item.value || 0), 0)
			},
			pieStyle() {
				if (!this.data.length || !this.totalValue) {
					return {
						width: this.size + 'px',
						height: this.size + 'px',
						background: '#e8f7ff'
					}
				}
				const parts = []
				let current = 0
				this.data.forEach((item) => {
					const percent = (Number(item.value || 0) / this.totalValue) * 100
					parts.push(`${item.color} ${current}% ${current + percent}%`)
					current += percent
				})
				return {
					width: this.size + 'px',
					height: this.size + 'px',
					background: 'conic-gradient(' + parts.join(', ') + ')'
				}
			}
		}
	}
</script>

<style lang="scss" scoped>
	.pie-chart {
		border-radius: 50%;
	}
</style>
