import { tb, REGISTRY } from './dsl.js';
import { EVENTS } from './blocks/events.js';

const cat = (name, colour, types, extra = {}) => ({
  kind: 'category', name, colour, contents: types.map((t) => (typeof t === 'string' ? tb(t) : t)), ...extra,
});
const num = (n) => ({ shadow: { type: 'math_number', fields: { NUM: n } } });
const txt = (s) => ({ shadow: { type: 'text', fields: { TEXT: s } } });
const sep = { kind: 'sep' };

const eventTypes = EVENTS.map((e) => 'sp_when_' + e[0]);

export const STANDARD = [
  cat('Logic', '#5b80a5', [
    { kind: 'block', type: 'controls_if' },
    { kind: 'block', type: 'controls_if', extraState: { hasElse: true } },
    { kind: 'block', type: 'logic_compare' }, { kind: 'block', type: 'logic_operation' },
    { kind: 'block', type: 'logic_negate' }, { kind: 'block', type: 'logic_boolean' },
    { kind: 'block', type: 'logic_null' }, { kind: 'block', type: 'logic_ternary' },
  ]),
  cat('Loops', '#5ba55b', [
    { kind: 'block', type: 'controls_repeat_ext', inputs: { TIMES: num(10) } },
    { kind: 'block', type: 'controls_whileUntil' },
    { kind: 'block', type: 'controls_for', inputs: { FROM: num(1), TO: num(10), BY: num(1) } },
    { kind: 'block', type: 'controls_forEach' },
    { kind: 'block', type: 'controls_flow_statements' },
  ]),
  cat('Math', '#5b67a5', [
    { kind: 'block', type: 'math_number' },
    { kind: 'block', type: 'math_arithmetic', inputs: { A: num(1), B: num(1) } },
    { kind: 'block', type: 'math_single', inputs: { NUM: num(9) } },
    { kind: 'block', type: 'math_trig', inputs: { NUM: num(45) } },
    { kind: 'block', type: 'math_constant' },
    { kind: 'block', type: 'math_number_property', inputs: { NUMBER_TO_CHECK: num(0) } },
    { kind: 'block', type: 'math_round', inputs: { NUM: num(3.1) } },
    { kind: 'block', type: 'math_on_list' },
    { kind: 'block', type: 'math_modulo', inputs: { DIVIDEND: num(64), DIVISOR: num(10) } },
    { kind: 'block', type: 'math_constrain', inputs: { VALUE: num(50), LOW: num(1), HIGH: num(100) } },
    { kind: 'block', type: 'math_random_int', inputs: { FROM: num(1), TO: num(100) } },
    { kind: 'block', type: 'math_random_float' },
    { kind: 'block', type: 'math_change', inputs: { DELTA: num(1) } },
  ]),
  cat('Text', '#5ba58c', [
    { kind: 'block', type: 'text' }, { kind: 'block', type: 'text_join' },
    { kind: 'block', type: 'text_append', inputs: { TEXT: txt('') } },
    { kind: 'block', type: 'text_length', inputs: { VALUE: txt('abc') } },
    { kind: 'block', type: 'text_isEmpty', inputs: { VALUE: txt('') } },
    { kind: 'block', type: 'text_indexOf', inputs: { VALUE: { block: { type: 'variables_get' } }, FIND: txt('abc') } },
    { kind: 'block', type: 'text_charAt', inputs: { VALUE: { block: { type: 'variables_get' } } } },
    { kind: 'block', type: 'text_getSubstring', inputs: { STRING: { block: { type: 'variables_get' } } } },
    { kind: 'block', type: 'text_changeCase', inputs: { TEXT: txt('abc') } },
    { kind: 'block', type: 'text_trim', inputs: { TEXT: txt('abc') } },
    { kind: 'block', type: 'text_replace', inputs: { FROM: txt('a'), TO: txt('b'), TEXT: txt('banana') } },
    { kind: 'block', type: 'text_reverse', inputs: { TEXT: txt('abc') } },
    { kind: 'block', type: 'text_print', inputs: { TEXT: txt('abc') } },
  ]),
  cat('Lists', '#745ba5', [
    { kind: 'block', type: 'lists_create_with', extraState: { itemCount: 3 } },
    { kind: 'block', type: 'lists_create_with', extraState: { itemCount: 0 } },
    { kind: 'block', type: 'lists_repeat', inputs: { NUM: num(5) } },
    { kind: 'block', type: 'lists_length' }, { kind: 'block', type: 'lists_isEmpty' },
    { kind: 'block', type: 'lists_indexOf', inputs: { VALUE: { block: { type: 'variables_get' } } } },
    { kind: 'block', type: 'lists_getIndex', inputs: { VALUE: { block: { type: 'variables_get' } } } },
    { kind: 'block', type: 'lists_setIndex', inputs: { LIST: { block: { type: 'variables_get' } } } },
    { kind: 'block', type: 'lists_getSublist', inputs: { LIST: { block: { type: 'variables_get' } } } },
    { kind: 'block', type: 'lists_split', inputs: { DELIM: txt(',') } },
    { kind: 'block', type: 'lists_sort' }, { kind: 'block', type: 'lists_reverse' },
  ]),
  cat('Colour', '#a5745b', [
    { kind: 'block', type: 'colour_picker' }, { kind: 'block', type: 'colour_random' },
    { kind: 'block', type: 'colour_rgb', inputs: { RED: num(100), GREEN: num(50), BLUE: num(0) } },
    { kind: 'block', type: 'colour_blend', inputs: { COLOUR1: { shadow: { type: 'colour_picker', fields: { COLOUR: '#ff0000' } } }, COLOUR2: { shadow: { type: 'colour_picker', fields: { COLOUR: '#3333ff' } } }, RATIO: num(0.5) } },
  ]),
  { kind: 'sep' },
  { kind: 'category', name: 'Variables', colour: '#a55b80', custom: 'VARIABLE' },
  { kind: 'category', name: 'Functions', colour: '#995ba5', custom: 'PROCEDURE' },
];

export function buildToolbox() {
  return {
    kind: 'categoryToolbox',
    contents: [
      { kind: 'category', name: 'Search', colour: '#888888', custom: 'SPRING_SEARCH' },
      sep,
      cat('App', 210, ['sp_run', 'sp_screen', 'sp_log', 'sp_alert', 'sp_alert_input', 'sp_action_sheet', 'sp_open_url', 'sp_badge_set', 'sp_badge_clear', 'sp_after', 'sp_every', 'sp_timer_start', 'sp_timer_stop', 'sp_js_stmt', 'sp_js_expr']),
      cat('Screens & lists', 260, ['sp_screen_new', 'sp_table_new', 'sp_section', 'sp_row', 'sp_row_tap', 'sp_row_switch', 'sp_row_contact', 'sp_row_editable', 'sp_table_add_row', 'sp_table_insert_row', 'sp_table_remove_row', 'sp_table_add_section', 'sp_table_clear', 'sp_table_row', 'sp_table_rows', 'sp_table_count', 'sp_set_editing', 'sp_edit_button', 'sp_vc_add', 'sp_vc_remove', 'sp_vc_add_get']),
      cat('Navigation & bars', 260, ['sp_nav_new', 'sp_tab_new', 'sp_nav_push', 'sp_nav_pop', 'sp_nav_root', 'sp_nav_top', 'sp_tab_select', 'sp_bar_button', 'sp_bar_system', 'sp_bar_flex', 'sp_bar_fixed', 'sp_set_button', 'sp_clear_button']),
      cat('Views', 160, ['sp_label', 'sp_button', 'sp_image', 'sp_switch', 'sp_textfield', 'sp_textview', 'sp_view', 'sp_scroll', 'sp_segmented', 'sp_slider', 'sp_spinner', 'sp_pager', 'sp_searchbar', 'sp_toolbar', 'sp_picker', 'sp_datepicker', 'sp_video', 'sp_draw_view']),
      cat('Layout & style', 20, ['sp_frame', 'sp_set_frame', 'sp_move_to', 'sp_move_by', 'sp_resize', 'sp_frame_part', 'sp_set_text', 'sp_get_text', 'sp_set_title', 'sp_set_bg', 'sp_set_alpha', 'sp_show_hide', 'sp_set_enabled', 'sp_set_transform', 'sp_set_shadow', 'sp_set_border', 'sp_autoresize', 'sp_add_subview', 'sp_add_subview_get', 'sp_remove_from_parent', 'sp_bring_front', 'sp_send_back']),
      cat('Controls', 20, ['sp_keyboard', 'sp_spinner_go', 'sp_scroll_to', 'sp_picker_select', 'sp_picker_get', 'sp_datepicker_set', 'sp_datepicker_time', 'sp_video_do', 'sp_video_seek', 'sp_video_info']),
      cat('Animation', 20, ['sp_animate', 'sp_transition']),
      cat('Properties', 20, ['sp_set_prop', 'sp_get_prop', 'sp_change_prop', 'sp_set_key', 'sp_get_key', 'sp_call', 'sp_call_get']),
      cat('Events', 40, ['sp_arg', ...eventTypes, 'sp_clear_handler']),
      cat('Drawing', 330, ['sp_set_draw', 'sp_d_fillrect', 'sp_d_strokerect', 'sp_d_line', 'sp_d_circle', 'sp_d_image', 'sp_d_text', 'sp_d_textbox', 'sp_d_save', 'sp_d_restore', 'sp_d_translate', 'sp_d_rotate', 'sp_d_scale', 'sp_d_alpha', 'sp_d_shadow', 'sp_d_noshadow', 'sp_d_cliprect', 'sp_d_lingrad', 'sp_d_radgrad', 'sp_d_pattern', 'sp_path_new', 'sp_path_move', 'sp_path_line', 'sp_path_quad', 'sp_path_curve', 'sp_path_arc', 'sp_path_rect', 'sp_path_oval', 'sp_path_close', 'sp_d_fillpath', 'sp_d_strokepath', 'sp_d_clippath', 'sp_font_width', 'sp_font_lineheight']),
      cat('Game', 120, ['sp_game_full', 'sp_game_new', 'sp_game_run', 'sp_game_clear', 'sp_g_sprite', 'sp_g_sprite_tint', 'sp_g_sprite_sheet', 'sp_g_text', 'sp_g_rect', 'sp_g_circle', 'sp_g_sphere', 'sp_item_remove', 'sp_item_move', 'sp_item_goto', 'sp_item_toward', 'sp_item_touching', 'sp_sphere_spin', 'sp_sphere_turn', 'sp_touch_prop']),
      cat('Game 3D', 120, ['sp_vec3', 'sp_g_box', 'sp_g_polygon', 'sp_g_segment', 'sp_g_camera', 'sp_g_light', 'sp_g_fog', 'sp_g_project', 'sp_quat_identity', 'sp_quat_axis', 'sp_quat_mul']),
      cat('Sound & media', 290, ['sp_sound_load', 'sp_sound_play', 'sp_music_play', 'sp_music_ctl', 'sp_music_volume', 'sp_music_seek', 'sp_music_info', 'sp_music_onend', 'sp_stream_new', 'sp_stream_write', 'sp_stream_ctl', 'sp_stream_info', 'sp_media_songs', 'sp_song_prop', 'sp_rec_start', 'sp_rec_stop', 'sp_rec_finished', 'sp_rec_info', 'sp_camera', 'sp_movie_play', 'sp_movie_stop']),
      cat('Game Center', 65, ['sp_gc_login', 'sp_gc_score', 'sp_gc_scores', 'sp_gc_achieve', 'sp_gc_show_board', 'sp_gc_show_ach', 'sp_gc_friends', 'sp_gc_match', 'sp_gc_send', 'sp_gc_ondata', 'sp_gc_onstate', 'sp_gc_leave', 'sp_gc_players']),
      cat('Device', 190, ['sp_haptic', 'sp_vibrate', 'sp_buzz', 'sp_battery', 'sp_device_obj', 'sp_device_info', 'sp_accel_obj', 'sp_accel_start', 'sp_accel_stop', 'sp_accel_read', 'sp_motion_start', 'sp_motion_stop']),
      cat('Saved data', 45, ['sp_storage_set', 'sp_storage_get', 'sp_storage_has', 'sp_storage_remove', 'sp_file_write', 'sp_file_append', 'sp_file_read', 'sp_file_write_json', 'sp_file_read_json', 'sp_file_exists', 'sp_file_list', 'sp_file_size', 'sp_file_mkdir', 'sp_file_remove', 'sp_file_move', 'sp_file_import', 'sp_file_download', 'sp_file_ref']),
      cat('Data & web', 45, ['sp_fetch', 'sp_json_to_text', 'sp_json_parse', 'sp_now', 'sp_date_part', 'sp_make_date', 'sp_dict_new', 'sp_dict_pair', 'sp_dict_merge', 'sp_dict_set', 'sp_dict_get', 'sp_dict_has', 'sp_dict_keys', 'sp_dict_delete', 'sp_require']),
      cat('Math helpers', 230, ['sp_clamp', 'sp_lerp', 'sp_map_range', 'sp_distance', 'sp_angle', 'sp_rect_overlap', 'sp_point_in_rect', 'sp_random_float', 'sp_to_fixed', 'sp_pad_number', 'sp_list_pick', 'sp_list_shuffle']),
      sep,
      ...STANDARD,
    ],
  };
}

/** Blocks matching a search query, as flyout contents. */
export function searchBlocks(query) {
  const q = (query || '').trim().toLowerCase();
  if (!q) return [{ kind: 'label', text: 'Type in the search box above to find blocks.' }];
  const words = q.split(/\s+/);
  const hits = REGISTRY.filter((b) => words.every((w) => b.text.includes(w))).slice(0, 40);
  if (!hits.length) return [{ kind: 'label', text: 'No blocks found for "' + q + '".' }];
  return hits.map((h) => tb(h.type));
}
