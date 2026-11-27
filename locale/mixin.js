import { localeState, t as $t, getLanguage } from './index.js'

/** 页面混入：模板 / methods 内用 this.t('中文') */
export default {
	data() {
		return {
			localeState
		}
	},
	methods: {
		t(zh) {
			void this.localeState.lang
			return $t(zh)
		},
		/**
		 * 接口双语字段（与 PetPlusU 一致）
		 * 中文用 field；非中文优先 fieldEn / field_en
		 * @param {object} item
		 * @param {string} [field='name'] 如 name、desc
		 */
		localizedField(item, field = 'name') {
			void this.localeState.lang
			if (!item) return ''
			const zh = item[field] || ''
			if (getLanguage() === 'zhCN') return zh
			const enCamel = field + 'En'
			const enSnake = field + '_en'
			return item[enCamel] || item[enSnake] || zh
		},
		/** 商品/分类名称：name / nameEn / name_en */
		localizedName(item) {
			return this.localizedField(item, 'name')
		},
		/** 商品描述：desc / descEn / desc_en */
		localizedDesc(item) {
			return this.localizedField(item, 'desc')
		}
	}
}
