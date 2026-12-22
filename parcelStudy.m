function result = parcelStudy(surfaceK, humidity)
% PARCELSTUDY   Follow a rising air parcel in 10 m steps.
% UGA ENGR 3140 coursework extension. Run parcelStudy or parcelStudy(295,60).
% To use the results without plotting, try data = parcelStudy(300,90).
% Cloud base and threshold heights are NaN if not reached within 15 km.
if nargin < 1, surfaceK = 300; end
if nargin < 2, humidity = 90; end
assert(isscalar(surfaceK) && surfaceK >= 285 && surfaceK <= 310, ...
       'Choose a surface temperature between 285 and 310 K.');
assert(isscalar(humidity) && humidity >= 20 && humidity <= 100, ...
       'Choose a relative humidity between 20 and 100 percent.');

% Dry adiabatic trajectory. The parcel exchanges no heat with its surroundings.
% This simplified trajectory omits latent heating and atmospheric mixing.
z = (0:1500)'/100;                            % km
P = 100*exp(-z/8.5);                          % kPa
T = surfaceK*(P/100).^(2/7);                  % K
v = 0.287*T./P;                               % m^3/kg dry air
work = cumsum([0; (P(1:end-1)+P(2:end))/2 .* diff(v)]); % kJ/kg

% Saturation pressure in kPa anchored at 300 K. Total water is conserved.
ps = 3.536*exp((2450/0.4615)*(1/300 - 1./T));
pv = ps(1)*(humidity/100);
r0 = 0.622*pv/(100-pv);
rs = 0.622*ps./(P-ps);
liquid = 1000*max(0,r0-rs)./v;                % g/m^3
rh = min(100,100*pv*(P/100)./ps);
base = find(pv*(P/100) >= ps,1);
rain = find(liquid >= 10,1);                  % course threshold only
result.cloudKm = NaN;
result.thresholdKm = NaN;
if ~isempty(base), result.cloudKm = z(base); end
if ~isempty(rain), result.thresholdKm = z(rain); end
result.zKm = z;
result.temperatureK = T;
result.workKJkg = work;
result.humidityPercent = rh;
result.liquidGm3 = liquid;

if nargout == 0
    subplot(2,1,1)
    plot(z,rh,'LineWidth',1.8); grid on
    ylabel('Relative humidity (%)')
    title(sprintf('Surface conditions: %g K, %g%% RH',surfaceK,humidity))
    subplot(2,1,2)
    plot(z,liquid,'-',[0 15],[10 10],'--','LineWidth',1.8); grid on
    xlabel('Altitude (km)'); ylabel('Liquid water (g/m^3)')
    legend('Condensate','Course threshold')
    fprintf('Cloud base %.2f km, threshold %.2f km (NaN = not reached)\n', ...
            result.cloudKm,result.thresholdKm);
end
end
