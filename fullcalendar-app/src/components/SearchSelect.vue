<template>
  <div class="search-select" @focusout="handleFocusOut">
    <input
      class="form-control"
      type="text"
      autocomplete="off"
      role="combobox"
      :aria-expanded="isOpen"
      :value="isOpen ? query : selectedText"
      :placeholder="placeholder"
      :required="required"
      @focus="open"
      @click="open"
      @input="handleInput"
      @keydown.down.prevent="move(1)"
      @keydown.up.prevent="move(-1)"
      @keydown.enter="handleEnter"
      @keydown.esc="close"
    />
    <ul v-if="isOpen" class="search-select__list list-group shadow" role="listbox">
      <li
        v-for="(option, index) in filteredOptions"
        :key="option.id"
        class="list-group-item list-group-item-action"
        :class="{ active: index === activeIndex }"
        role="option"
        :aria-selected="String(option.id) === String(modelValue)"
        @mousedown.prevent="choose(option)"
      >
        {{ option.text }}
      </li>
      <li v-if="!filteredOptions.length" class="list-group-item disabled">No results</li>
    </ul>
  </div>
</template>

<script>
export default {
  name: 'SearchSelect',
  props: {
    options: {
      type: Array,
      default: () => [],
    },
    modelValue: {
      type: [String, Number],
      default: null,
    },
    placeholder: {
      type: String,
      default: '',
    },
    required: {
      type: Boolean,
      default: false,
    },
  },
  emits: ['update:modelValue', 'change', 'select'],
  data() {
    return {
      isOpen: false,
      query: '',
      activeIndex: 0,
    };
  },
  computed: {
    selectedText() {
      const selected = this.options.find(option => String(option.id) === String(this.modelValue));
      return selected ? selected.text : '';
    },
    filteredOptions() {
      const needle = this.query.trim().toLowerCase();
      return this.options.filter(option => String(option.text).toLowerCase().includes(needle));
    },
  },
  methods: {
    open() {
      // The input keeps focus after a choice, so a click on it must open the
      // list again; a click or a focus while it is open must not reset it.
      if (this.isOpen) {
        return;
      }
      this.query = '';
      this.activeIndex = 0;
      this.isOpen = true;
    },
    close() {
      this.isOpen = false;
    },
    handleInput(event) {
      this.query = event.target.value;
      this.activeIndex = 0;
      this.isOpen = true;
    },
    handleFocusOut(event) {
      if (!this.$el.contains(event.relatedTarget)) {
        this.close();
      }
    },
    move(step) {
      const count = this.filteredOptions.length;
      if (!count) {
        return;
      }
      this.isOpen = true;
      this.activeIndex = (this.activeIndex + step + count) % count;
    },
    handleEnter(event) {
      if (!this.isOpen) {
        return;
      }
      event.preventDefault();
      const option = this.filteredOptions[this.activeIndex];
      if (option) {
        this.choose(option);
      }
    },
    choose(option) {
      this.$emit('update:modelValue', option.id);
      this.$emit('change', option.id);
      this.$emit('select', option);
      this.close();
    },
  },
};
</script>

<style lang="scss">
.fullcalendar-app {
  .search-select {
    position: relative;

    &__list {
      position: absolute;
      z-index: 1060;
      width: 100%;
      max-height: 220px;
      margin: 2px 0 0;
      overflow-y: auto;
      font-size: 14px;
    }

    .list-group-item {
      cursor: pointer;
    }
  }
}
</style>
