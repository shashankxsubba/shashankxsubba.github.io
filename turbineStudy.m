function result = turbineStudy(pressureRatio)
% TURBINESTUDY   Compare two heat-addition constraints on a gas turbine.
% UGA ENGR 3140 coursework extension. Run turbineStudy or turbineStudy(6).
% To use the results without plotting, try data = turbineStudy(8).
% Temperatures in K, enthalpies in kJ/kg, efficiencies as percentages.
if nargin == 0
    pressureRatio = 8;
end
assert(isscalar(pressureRatio) && pressureRatio >= 4 && pressureRatio <= 10, ...
       'Choose a pressure ratio between 4 and 10.');

% Selected ideal-gas air data from Table A-17. Each row is [T, h, Pr].
air = [
     290   290.16     1.2311
     300   300.19     1.3860
     350   350.49     2.3790
     400   400.98     3.8060
     450   451.80     5.7750
     500   503.02     8.4110
     550   555.74    11.8600
     570   575.59    13.5000
     580   586.04    14.3800
     600   607.02    16.2800
     650   659.84    21.8600
     700   713.27    28.8000
     750   767.29    37.3500
     800   821.95    47.7500
     840   866.08    57.6000
     860   888.27    63.0900
     900   932.93    75.2900
    1000  1046.04   114.0000
    1100  1161.07   167.1000
    1200  1277.79   238.0000
    1300  1395.97   330.9000
    1400  1515.42   450.5000
    1500  1635.97   601.9000
    1600  1757.57   791.2000
    1700  1880.10  1025.0000
    1750  1941.60  1161.0000
    1800  2003.30  1310.0000
];
T = air(:,1); h = air(:,2); Pr = air(:,3);
h1 = interp1(T,h,293.15);
h2s = interp1(Pr,h,pressureRatio * interp1(T,Pr,293.15));
eff = (50:100)';
wc = (h2s-h1) ./ (eff/100);
h2 = h1 + wc;

% For each combustor condition, expand isentropically to inlet pressure.
h1500 = interp1(T,h,1500);
qRef = h1500 - h2s;
h3 = [h1500*ones(size(h2)), h2+qRef];
h4 = interp1(Pr,h,interp1(h,Pr,h3)/pressureRatio);
qin = h3 - [h2 h2];
eta = 100 * (h3 - h4 - [wc wc]) ./ qin;
assert(all(isfinite(eta(:))) && abs(eta(end,1)-eta(end,2)) < 1e-8, ...
       'Check property range and ideal-compressor limit.');

result.compressorEfficiency = eff;
result.outletK = interp1(h,T,h2);
result.fixedTemperature = eta(:,1);
result.fixedHeat = eta(:,2);
if nargout == 0
    subplot(2,1,1)
    plot(eff,result.outletK,'LineWidth',1.8)
    ylabel('Compressor outlet (K)'); grid on
    title(sprintf('Gas turbine at pressure ratio %g:1',pressureRatio))
    subplot(2,1,2)
    plot(eff,eta(:,1),'-',eff,eta(:,2),'--','LineWidth',1.8)
    legend('Fixed 1500 K','Fixed heat input','Location','southeast')
    xlabel('Compressor efficiency (%)'); ylabel('Cycle efficiency (%)'); grid on
end
end
