// Xử lý chuyển tab
document.querySelectorAll('.tab-btn').forEach(button => {
    button.addEventListener('click', () => {
        // Xóa class active ở tất cả các nút
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        // Xóa class active ở tất cả các tab content
        document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));

        // Thêm class active cho nút được bấm
        button.classList.add('active');
        // Hiển thị tab content tương ứng
        const target = button.getAttribute('data-target');
        document.getElementById(target).classList.add('active');
    });
});

document.getElementById('calculate-btn').addEventListener('click', function () {
    const t_bc_input = document.getElementById('t_bc').value;
    const t_cb_input = document.getElementById('t_cb').value;
    const l_dist_input = document.getElementById('l_dist').value;
    const t_tk_input = document.getElementById('t_tk').value;
    const t_cc_input = document.getElementById('t_cc').value || "30";

    if (!t_bc_input || !t_cb_input || !l_dist_input || !t_tk_input) {
        alert("Vui lòng nhập đầy đủ hoặc kiểm tra lại các thông số đầu vào!");
        return;
    }

    const t_bc = parseFloat(t_bc_input);
    const t_cb = parseFloat(t_cb_input);
    const L = parseFloat(l_dist_input);
    const t_tk = parseFloat(t_tk_input);
    const t_cc = parseFloat(t_cc_input);

    const t_td_sub = L; // L * 60 / 60 = L

    const t_td = t_bc + t_cb + t_td_sub + t_tk;

    let t1 = 10;
    let t2 = t_td - 10;
    if (t_td <= 10) {
        t1 = t_td;
        t2 = 0;
    }

    const v1 = 1.5;

    // R_lt = 0,5 * v1 * t1 + v1 * t2
    const R_lt = (0.5 * v1 * t1) + (v1 * t2);

    // S_đc = 0,5 * 3,14 * (R_lt * R_lt)
    const S_dc = 0.5 * 3.14 * (R_lt * R_lt);
    const S_cc = S_dc;

    // Các hằng số mới
    const i_ct = 0.1;
    const q_L = 7;
    const n_L = 2;
    const q_Lm = 3.5;
    const n_l = 4;

    // Tính toán lượng nước, phương tiện
    const Q_ct = S_cc * i_ct;
    const N_lcc_raw = Q_ct / q_L;

    let N_lcc;
    const fraction = N_lcc_raw - Math.floor(N_lcc_raw);
    if (fraction > 0 && fraction < 0.7) {
        N_lcc = Math.floor(N_lcc_raw);
    } else {
        N_lcc = Math.ceil(N_lcc_raw);
    }
    if (N_lcc < 1 && Q_ct > 0) N_lcc = 1; // Đảm bảo luôn có ít nhất 1 lăng nếu có cháy

    const N_xcc_raw = N_lcc / n_L;
    const N_xcc = Math.ceil(N_xcc_raw);

    const Q_lm = 0.5 * Q_ct;

    const N_llm_raw = Q_lm / q_Lm;
    const N_llm = Math.ceil(N_llm_raw);

    const N_xlm_raw = N_llm / n_l;
    const N_xlm = Math.ceil(N_xlm_raw); // theo vd: 0,5->1 làm tròn

    const V_nuoc_lit = (Q_ct + Q_lm) * t_cc * 60;
    const V_nuoc_m3 = V_nuoc_lit / 1000;

    // Helper function formats numbers with commas as decimal separator
    function formatNum(num) {
        if (Number.isInteger(num)) {
            return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
        }
        let str = parseFloat(num.toFixed(2)).toString();
        let parts = str.split('.');
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".");
        return parts.join(',');
    }

    function padZero(num) {
        return num < 10 && num > 0 ? "0" + num : num;
    }

    const t2_text = t_td <= 10 ? `t<sub>2</sub> = 0 phút (do &tau;<sub>td</sub> &le; 10)` : `t<sub>2</sub> = &tau;<sub>td</sub> - 10 = ${formatNum(t_td)} - 10 = ${formatNum(t2)} phút`;

    let xeLamMatText = `${formatNum(N_xlm_raw)}`;
    if (!Number.isInteger(N_xlm_raw)) {
        xeLamMatText += ` làm tròn ${padZero(N_xlm)}`;
    }

    const htmlContent = `
        <p class="bold">Tính toán diện tích đám cháy và diện tích chữa cháy:</p>
        <p>- <span class="italic bold">Thời gian cháy tự do của đám cháy:</span></p>
        <p class="indent-1">&tau;<sub>td</sub> = &tau;<sub>bc</sub> + &tau;<sub>cb</sub> + &tau;<sub>tđ</sub> + &tau;<sub>tk</sub> (phút)</p>
        <p>Trong đó:</p>
        <p class="indent-1">&tau;<sub>bc</sub> : Thời gian báo cháy là thời gian từ khi phát sinh cháy đến khi phát hiện có cháy và báo cho lực lượng phòng cháy và chữa cháy chuyên nghiệp (phút);<br>
        &tau;<sub>bc</sub> = ${formatNum(t_bc)} (phút).</p>
        
        <p class="indent-1">&tau;<sub>cb</sub> : Thời gian đội chữa cháy chuyên nghiệp khi nhận được tin báo cháy cho đến khi xuất xe ra khỏi đơn vị (phút); &tau;<sub>cb</sub> = ${formatNum(t_cb)} (phút).</p>
        
        <p class="indent-1">&tau;<sub>tđ</sub>: Thời gian trên đường đến đám cháy<br>
        &tau;<sub>tđ</sub> = L.60/60 = ${formatNum(L)}*60/60 = ${formatNum(t_td_sub)} (phút).</p>
        
        <p class="indent-1">&tau;<sub>tk</sub>: Thời gian triển khai lực lượng phương tiện chữa cháy.<br>
        &tau;<sub>tk</sub> = ${formatNum(t_tk)} (phút).</p>
        
        <p>- Như vậy: &tau;<sub>td</sub> = &tau;<sub>bc</sub> + &tau;<sub>cb</sub> + &tau;<sub>tđ</sub> + &tau;<sub>tk</sub> = <span class="highlight">${formatNum(t_bc)} + ${formatNum(t_cb)} + ${formatNum(t_td_sub)} + ${formatNum(t_tk)} = ${formatNum(t_td)} (phút)</span></p>
        
        <p>- Xác định khoảng cách lan truyền của đám cháy</p>
        <p class="indent-1">t<sub>1</sub> = ${formatNum(t1)} phút</p>
        <p class="indent-1">${t2_text}</p>
        <p class="indent-1">v<sub>1</sub> = ${formatNum(v1)} m/phút</p>
        
        <p class="indent-1">R<sub>LT</sub> = 0,5 * v<sub>1</sub> * t<sub>1</sub> + v<sub>1</sub> * t<sub>2</sub> = <span class="highlight">0,5 * ${formatNum(v1)} * ${formatNum(t1)} + ${formatNum(v1)} * ${formatNum(t2)} = ${formatNum(R_lt)} m</span></p>
        
        <p class="indent-1">S<sub>đc</sub> = 0,5 * 3,14 * (R<sub>LT</sub>)<sup>2</sup> = <span class="highlight">0,5 * 3,14 * (${formatNum(R_lt)})<sup>2</sup> = ${formatNum(S_dc)} (m<sup>2</sup>)</span></p>
        
        <p class="indent-1">S<sub>cc</sub> = S<sub>đc</sub> = <span class="highlight">${formatNum(S_cc)} (m<sup>2</sup>)</span></p>

        <p class="bold">- Tính toán lực lượng phương tiện trực tiếp chữa cháy, cứu nạn, cứu hộ:</p>
        <p>- Xác định lưu lượng nước cần thiết để chữa cháy:</p>
        <p class="indent-1">Q<sub>Cần thiết</sub> = S<sub>Chữa cháy</sub> . i<sub>ct</sub> = <span class="highlight">${formatNum(S_cc)} * ${formatNum(i_ct)} = ${formatNum(Q_ct)} l/s</span></p>
        
        <p>- Xác định số lăng cần thiết để chữa cháy:</p>
        <p class="indent-1">N<sub>Lăng chữa cháy</sub> = Q<sub>Cần thiết</sub> / q<sub>L</sub> = <span class="highlight">${formatNum(Q_ct)} / ${formatNum(q_L)} = ${N_lcc} Lăng A</span></p>
        
        <p>- Xác định số lượng xe cần thiết để chữa cháy:</p>
        <p class="indent-1">N<sub>Xe Chữa Cháy</sub> = N<sub>Lăng Chữa Cháy</sub> / n<sub>L</sub> = <span class="highlight">${N_lcc} / ${formatNum(n_L)} = ${N_xcc} xe</span></p>

        <p>- Xác định lưu lượng nước cần thiết để làm mát cho CBCS và CKXD</p>
        <p class="indent-1">Q<sub>Làm Mát</sub> = 0,5 . Q<sub>Cần Thiết</sub> = <span class="highlight">0,5 * ${formatNum(Q_ct)} = ${formatNum(Q_lm)} l/s</span></p>

        <p>- Xác định số lăng B phun nước cần thiết để làm mát cho CBCS và CKXD</p>
        <p class="indent-1">N<sub>Lăng Làm Mát</sub> = Q<sub>Làm Mát</sub> / q<sub>Lm</sub> = <span class="highlight">${formatNum(Q_lm)} / ${formatNum(q_Lm)} = ${padZero(N_llm)} lăng B</span></p>

        <p>- Xác định số lượng xe cần thiết để làm mát:</p>
        <p class="indent-1">N<sub>Xe Làm Mát</sub> = N<sub>Lăng Làm Mát</sub> / n<sub>l</sub> = <span class="highlight">${padZero(N_llm)} / ${formatNum(n_l)} = ${xeLamMatText} xe</span></p>

        <p class="bold">- Tính toán lượng nước và chất chữa cháy cần thiết để chữa cháy:</p>
        <p>Giả định sau khoảng thời gian T<sub>chữa cháy</sub> = ${formatNum(t_cc)} phút đám cháy được dập tắt</p>
        <p>Vậy lượng nước cần thiết để dập tắt đám cháy là:</p>
        <p class="indent-1">V<sub>nước</sub> = (Q<sub>chữa cháy</sub> + Q<sub>làm mát</sub>) . T<sub>chữa cháy</sub> = <span class="highlight">(${formatNum(Q_ct)} + ${formatNum(Q_lm)}) * ${formatNum(t_cc)} * 60 = ${formatNum(V_nuoc_lit)} lít = ${formatNum(V_nuoc_m3)} m<sup>3</sup></span></p>
    `;

    document.getElementById('result-content').innerHTML = htmlContent;
    document.getElementById('result-container').style.display = 'block';

    // Smooth scroll to result on mobile
    if (window.innerWidth < 850) {
        document.getElementById('result-container').scrollIntoView({ behavior: 'smooth' });
    }
});

document.getElementById('calculate-btn-2').addEventListener('click', function () {
    const t_bc_input = document.getElementById('t_bc_2').value;
    const t_cb_input = document.getElementById('t_cb_2').value;
    const l_dist_input = document.getElementById('l_dist_2').value;
    const t_tk_input = document.getElementById('t_tk_2').value;
    const t_cc_input = document.getElementById('t_cc_2').value || "10";
    const a_input = document.getElementById('a_2').value;
    const b_input = document.getElementById('b_2').value;

    if (!t_bc_input || !t_cb_input || !l_dist_input || !t_tk_input || !a_input || !b_input) {
        alert("Vui lòng nhập đầy đủ hoặc kiểm tra lại các thông số đầu vào!");
        return;
    }

    const t_bc = parseFloat(t_bc_input);
    const t_cb = parseFloat(t_cb_input);
    const L = parseFloat(l_dist_input);
    const t_tk = parseFloat(t_tk_input);
    const t_cc = parseFloat(t_cc_input);
    const a = parseFloat(a_input);
    const b = parseFloat(b_input);

    const t_td_sub = L;

    const t_td = t_bc + t_cb + t_td_sub + t_tk;

    let t1 = 10;
    let t2 = t_td - 10;
    if (t_td <= 10) {
        t1 = t_td;
        t2 = 0;
    }

    const v1 = 1.5;
    const R_lt = (0.5 * v1 * t1) + (v1 * t2);

    const S_dc = a * b;
    const S_cc = S_dc;

    const i_ct = 0.08;
    const Q_cc_ct = S_cc * i_ct;
    const q_lpb = 6;

    let N_lpb = Math.ceil(Q_cc_ct / q_lpb);
    if (N_lpb < 1 && Q_cc_ct > 0) N_lpb = 1;

    const n_lpb_tren_xe = 1;
    const N_xe_cc = Math.ceil(N_lpb / n_lpb_tren_xe);

    const Q_lm_ct = 0.5 * Q_cc_ct;
    const q_lB = 3.5;
    const N_l_lm_raw = Q_lm_ct / q_lB;
    let N_l_lm = Math.ceil(N_l_lm_raw);
    if (N_l_lm < 1 && Q_lm_ct > 0) N_l_lm = 1;

    const n_l_xe = 4;
    const N_xe_lm_raw = N_l_lm / n_l_xe;
    const N_xe_lm = Math.ceil(N_xe_lm_raw);

    const N_xe = N_xe_cc + N_xe_lm;
    const N_td = N_xe;
    const N_cbcs = N_td * 6;

    const q_ctb = 0.36;
    const k_dt = 3;
    const W_ctb = N_lpb * q_ctb * t_cc * 60 * k_dt;
    const W_h2o_pha = (W_ctb * 94) / 6;

    const W_nuoc_lm = Q_lm_ct * t_cc * 60;

    const tong_chat_chua_chay_bot = W_ctb;
    const tong_chat_chua_chay_nuoc = (W_h2o_pha + W_nuoc_lm) / 1000;

    function formatNum(num) {
        if (Number.isInteger(num)) {
            return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
        }
        let str = parseFloat(num.toFixed(2)).toString();
        let parts = str.split('.');
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".");
        return parts.join(',');
    }

    function padZero(num) {
        return num < 10 && num > 0 ? "0" + num : num;
    }

    const t2_text = t_td <= 10 ? `t<sub>2</sub> = 0 phút (do &tau;<sub>td</sub> &le; 10)` : `t<sub>2</sub> = &tau;<sub>td</sub> - 10 = ${formatNum(t_td)} - 10 = ${formatNum(t2)} phút`;

    const htmlContent = `
        <p class="bold">- Tính toán diện tích đám cháy và diện tích chữa cháy:</p>
        <p>- <span class="italic bold">Xác định thời gian cháy tự do</span></p>
        <p class="indent-1">Thời gian cháy tự do: &tau;<sub>td</sub> = &tau;<sub>bc</sub> + &tau;<sub>cb</sub> + &tau;<sub>tđ</sub> + &tau;<sub>tk</sub></p>
        <p>Trong đó:</p>
        <p class="indent-1">Thời gian từ khi phát cháy đến khi lực lượng chuyên nghiệp nhận được thông tin: &tau;<sub>bc</sub> = ${formatNum(t_bc)} (phút).</p>
        <p class="indent-1">Thời gian nhận tin, xuất xe: &tau;<sub>cb</sub> = ${formatNum(t_cb)} (phút).</p>
        <p class="indent-1">Thời gian trên đường: &tau;<sub>tđ</sub> = L.60 / V = ${formatNum(L)}.60 / 60 = ${formatNum(t_td_sub)} (phút).</p>
        <p class="indent-1">Thời gian triển khai: &tau;<sub>tk</sub> = ${formatNum(t_tk)} (phút).</p>
        <p>Vậy: &tau;<sub>td</sub> = ${formatNum(t_bc)} + ${formatNum(t_cb)} + ${formatNum(t_td_sub)} + ${formatNum(t_tk)} = <span class="highlight">${formatNum(t_td)} (phút)</span>.</p>
        
        <p>- <span class="italic bold">Xác định khoảng cách lan truyền của đám cháy (R<sub>lt</sub>)</span></p>
        <p class="indent-1">Vì &tau;<sub>td</sub> > 10 phút nên: Khoảng cách lan truyền của đám cháy: R<sub>lt</sub> = 0,5 . v<sub>1</sub> . t<sub>1</sub> + v<sub>1</sub> . t<sub>2</sub></p>
        <p>Trong đó:</p>
        <p class="indent-1">t<sub>1</sub> = ${formatNum(t1)} phút</p>
        <p class="indent-1">${t2_text}</p>
        <p class="indent-1">v<sub>1</sub> = ${formatNum(v1)} m/phút</p>
        <p class="indent-1">R<sub>lt</sub> = 0,5 . ${formatNum(v1)} . ${formatNum(t1)} + ${formatNum(v1)} . ${formatNum(t2)} = <span class="highlight">${formatNum(R_lt)} (m)</span></p>
        
        <p>- <span class="italic bold">Xác định hình dạng, diện tích đám cháy (S<sub>đc</sub>)</span></p>
        <p>Cháy phát triển theo dạng hình tròn, xuất phát tại xe bồn lan theo lượng xăng dầu chảy loang xung quanh khu vực xe gây cháy lan sang với diện tích:</p>
        <p class="indent-1">S<sub>đc</sub> = a.b = ${formatNum(a)}.${formatNum(b)} = <span class="highlight">${formatNum(S_dc)} m<sup>2</sup></span>.</p>
        
        <p>- <span class="italic bold">Xác định biện pháp chữa cháy và diện tích chữa cháy</span></p>
        <p>Khu vực cháy có diện tích ${formatNum(S_dc)} m<sup>2</sup>, lực lượng, phương tiện tham gia chữa cháy đủ khả năng khống chế và dập tắt đám cháy trên toàn bộ diện tích nên áp dụng chữa cháy theo diện tích.</p>
        <p class="indent-1">S<sub>cc</sub> = S<sub>đc</sub> = <span class="highlight">${formatNum(S_cc)} m<sup>2</sup></span>.</p>

        <p>- <span class="italic bold">Xác định lưu lượng dung dịch chất tạo bọt cần thiết để dập tắt đám cháy:</span></p>
        <p class="indent-1">Q<sup>cc</sup><sub>ct</sub> = S<sub>cc</sub> . i<sub>ct</sub> = ${formatNum(S_cc)} . ${formatNum(i_ct)} = <span class="highlight">${formatNum(Q_cc_ct)} l/s</span></p>
        <p>Trong đó, i<sub>ct</sub>: Cường độ phun dung dịch chất tạo bọt cần thiết dập tắt đám cháy xăng, i<sub>ct</sub> = ${formatNum(i_ct)} (l/m<sup>2</sup>.s)</p>
        
        <p>- <span class="italic bold">Xác định số lăng cần thiết để chữa cháy (ta sử dụng lăng LPB-600 có lưu lượng phun q<sub>l</sub> = 6 l/s)</span></p>
        <p class="indent-1">N<sup>cc</sup><sub>LPB-600</sub> = Q<sup>cc</sup><sub>ct</sub> / q<sub>l</sub> = ${formatNum(Q_cc_ct)} / ${formatNum(q_lpb)} = <span class="highlight">${formatNum(Q_cc_ct / q_lpb)} lấy tròn ${N_lpb} lăng LPB-600</span></p>
        
        <p>- <span class="italic bold">Xác định số xe cần thiết để dập tắt đám cháy:</span></p>
        <p class="indent-1">N<sub>xe cc</sub> = N<sub>LPB-600</sub> / n<sub>LPB-600 trên xe</sub> = ${N_lpb} / ${n_lpb_tren_xe} = <span class="highlight">${N_xe_cc} xe</span>.</p>

        <p class="bold">- Tính toán lực lượng, phương tiện làm mát và lực lượng, phương tiện tham gia chữa cháy, cứu nạn, cứu hộ</p>
        <p>- <span class="italic bold">Xác định lưu lượng nước làm mát cho CBCS và CKXD</span></p>
        <p class="indent-1">Q<sup>lm</sup><sub>ct</sub> = 0,5 . Q<sup>cc</sup><sub>ct</sub> = 0,5 . ${formatNum(Q_cc_ct)} = <span class="highlight">${formatNum(Q_lm_ct)} l/s</span></p>
        
        <p>- <span class="italic bold">Xác định số lăng cần thiết để làm mát (sử dụng lăng B, q<sub>l</sub> = 3,5 l/s)</span></p>
        <p class="indent-1">N<sup>lm</sup><sub>l</sub> = Q<sup>lm</sup><sub>ct</sub> / q<sub>l</sub> = ${formatNum(Q_lm_ct)} / ${formatNum(q_lB)} = <span class="highlight">${formatNum(N_l_lm_raw)} lấy tròn ${padZero(N_l_lm)} lăng B</span></p>
        
        <p>- <span class="italic bold">Xác định số xe cần thiết để làm mát cho CBCS và CKXD:</span></p>
        <p class="indent-1">N<sup>lm</sup><sub>xe</sub> = N<sup>lm</sup><sub>l</sub> / n<sub>l/xe</sub> = ${formatNum(N_l_lm)} / ${formatNum(n_l_xe)} = <span class="highlight">${formatNum(N_xe_lm_raw)} lấy tròn ${N_xe_lm} xe chữa cháy</span></p>
        
        <p>- <span class="italic bold">Xác định tổng số xe cần thiết để chữa cháy và làm mát cho CBCS và CKXD:</span></p>
        <p class="indent-1">N<sub>xe</sub> = N<sup>cc</sup><sub>xe</sub> + N<sup>lm</sup><sub>xe</sub> = ${N_xe_cc} + ${N_xe_lm} = <span class="highlight">${N_xe} xe</span></p>

        <p>- <span class="italic bold">Tổng số tiểu đội cần thiết để chữa cháy và làm mát cho CBCS và CKXD:</span></p>
        <p class="indent-1">N<sub>tđ</sub> = N<sub>xe</sub> = <span class="highlight">${N_td} tiểu đội</span></p>

        <p>- <span class="italic bold">Xác định số CBCS cần thiết chữa cháy và làm mát:</span></p>
        <p class="indent-1">N<sub>CBCS</sub> = N<sub>tđ</sub> . 6 = ${N_td} . 6 = <span class="highlight">${N_cbcs} CBCS</span></p>
        

        <p class="bold">- Tính toán lượng nước và chất chữa cháy cần thiết để chữa cháy</p>
        <p>- <span class="italic bold">Số lượng chất tạo bọt cần thiết (W<sub>ctb</sub>) để dập tắt đám cháy:</span></p>
        <p class="indent-1">W<sub>ctb</sub> = N<sub>LPB-600</sub> &times; q<sub>ctb</sub> &times; &tau; &times; 60 &times; k<sub>dt</sub> = ${N_lpb} &times; ${formatNum(q_ctb)} &times; ${formatNum(t_cc)} &times; 60 &times; ${k_dt} = <span class="highlight">${formatNum(W_ctb)} lít</span>.</p>
        <p class="indent-1">+ &tau; = ${formatNum(t_cc)} phút, thời gian chữa cháy tiêu chuẩn.</p>
        <p class="indent-1">+ k<sub>dt</sub> = ${k_dt}, hệ số dự trữ chất tạo bọt có độ nở trung bình.</p>
        <p class="indent-1">+ q<sub>ctb</sub> = ${formatNum(q_ctb)} l/s, lưu lượng phun chất tạo bọt của lăng LPB-600.</p>

        <p>- <span class="italic bold">Lượng nước cần thiết để pha hết số chất tạo bọt dập tắt đám cháy:</span></p>
        <p class="indent-1">W<sub>h2o</sub> = W<sub>ctb</sub> . 94 / 6 = ${formatNum(W_ctb)} . 94 / 6 = <span class="highlight">${formatNum(W_h2o_pha)} lít &approx; ${formatNum(W_h2o_pha / 1000)} m<sup>3</sup></span></p>

        <p>- <span class="italic bold">Lượng nước cần thiết làm mát:</span></p>
        <p class="indent-1">W<sub>nước lm</sub> = Q<sup>lm</sup><sub>ct</sub> . T<sub>cc</sub> . 60 = ${formatNum(Q_lm_ct)} . ${formatNum(t_cc)} . 60 = <span class="highlight">${formatNum(W_nuoc_lm)} lít = ${formatNum(W_nuoc_lm / 1000)} m<sup>3</sup></span></p>
        
        <p class="bold">- Tổng lực lượng phương tiện tham gia chữa cháy, cứu nạn, cứu hộ</p>
        <p>- Tổng số phương tiện: 01 xe chỉ huy, ${N_xe} xe chữa cháy, 01 xe cứu thương, 1 xe chở nước, 01 xe chở lực lượng phương tiện.</p>
        <p>- Tổng số CBCS tham gia chữa cháy, CNCH: <span class="highlight">${N_cbcs} CBCS</span>.</p>
        <p>- Tổng số chất chữa cháy: <span class="highlight">${formatNum(tong_chat_chua_chay_bot)} lít chất tạo bọt; ${formatNum(tong_chat_chua_chay_nuoc)} m<sup>3</sup> nước</span>.</p>
    `;

    document.getElementById('result-content-2').innerHTML = htmlContent;
    document.getElementById('result-container-2').style.display = 'block';

    if (window.innerWidth < 850) {
        document.getElementById('result-container-2').scrollIntoView({ behavior: 'smooth' });
    }
});
