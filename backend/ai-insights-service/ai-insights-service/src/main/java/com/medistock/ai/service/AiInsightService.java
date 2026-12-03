package com.medistock.ai.service;

import com.medistock.ai.dto.InventoryMedicine;
import com.medistock.ai.dto.InventorySale;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AiInsightService {

    private final RestClient inventoryRestClient;

    public AiInsightService(RestClient inventoryRestClient) {
        this.inventoryRestClient = inventoryRestClient;
    }

    public String generateWeatherLabel(double temperatureC, int weatherCode) {
        if (weatherCode >= 95) return "Stormy";
        if ((weatherCode >= 51 && weatherCode <= 67) || (weatherCode >= 80 && weatherCode <= 82)) return temperatureC >= 30 ? "Warm Rain" : "Light Rain";
        if (weatherCode >= 71 && weatherCode <= 86) return "Snowy";
        if (weatherCode == 45 || weatherCode == 48) return "Foggy";
        if (weatherCode == 0) {
            if (temperatureC >= 36) return "Very Hot";
            if (temperatureC >= 30) return "Warm";
            if (temperatureC <= 12) return "Cool";
            return "Clear";
        }
        if (temperatureC >= 36) return "Very Hot";
        if (temperatureC >= 30) return "Warm";
        if (temperatureC <= 12) return "Cool";
        return "Cloudy";
    }

    public List<String> generateWeatherAdvice(double temperatureC, int weatherCode) {
        List<String> suggestions = new ArrayList<>();
        if (weatherCode >= 95) suggestions.add("Thunderstorm conditions: stay indoors where practical and keep essential medicines dry and accessible.");
        else if ((weatherCode >= 51 && weatherCode <= 67) || (weatherCode >= 80 && weatherCode <= 82)) suggestions.add("Rainy conditions: stay dry, keep medicines protected from moisture, and carry enough water for the day.");
        else if (weatherCode >= 71 && weatherCode <= 86) suggestions.add("Cold weather: keep warm, stay hydrated and avoid abrupt temperature changes.");
        else if (weatherCode == 45 || weatherCode == 48) suggestions.add("Foggy conditions: take extra care while travelling and keep medicines stored safely.");
        if (temperatureC >= 36) suggestions.add("Very high temperature: drink water regularly, reduce prolonged midday heat and take cool breaks.");
        else if (temperatureC >= 30) suggestions.add("Warm temperature: increase hydration and take short cooling breaks during busy hours.");
        else if (temperatureC <= 12) suggestions.add("Cool temperature: prefer warm fluids, dress comfortably and maintain a steady hydration routine.");
        if (suggestions.isEmpty()) suggestions.add("Weather looks comfortable today: keep normal hydration, meals and daily activity consistent.");
        return suggestions;
    }

    public List<String> generateInsights(String currentUser) {

        InventoryMedicine[] medicines = inventoryRestClient.get()
                .uri("/api/medicines")
                .header("X-Auth-Username", currentUser)
                .retrieve()
                .body(InventoryMedicine[].class);

        InventorySale[] sales = inventoryRestClient.get()
                .uri("/api/sales")
                .header("X-Auth-Username", currentUser)
                .retrieve()
                .body(InventorySale[].class);

        List<String> insights = new ArrayList<>();

        if (medicines == null || medicines.length == 0) {
            insights.add("No inventory data is available for generating insights.");
            return insights;
        }

        if (sales == null) {
            sales = new InventorySale[0];
        }

        Map<String, Integer> recentSales = Arrays.stream(sales)
                .filter(sale -> sale.saleDate() != null)
                .filter(sale ->
                        !sale.saleDate().isBefore(LocalDate.now().minusDays(30)))
                .collect(Collectors.groupingBy(
                        InventorySale::medicineName,
                        Collectors.summingInt(InventorySale::quantity)
                ));

        for (InventoryMedicine medicine : medicines) {

            int soldLast30Days =
                    recentSales.getOrDefault(medicine.name(), 0);

            if (medicine.quantity() <= 10) {
                insights.add(
                        medicine.name()
                                + " has low stock. Consider restocking soon."
                );
            }

            if (soldLast30Days > 0) {

                double averageDailySales =
                        soldLast30Days / 30.0;

                double estimatedRunOutDays =
                        medicine.quantity() / averageDailySales;

                if (estimatedRunOutDays <= 10) {

                    insights.add(
                            "Based on recent sales, "
                                    + medicine.name()
                                    + " may run out in about "
                                    + Math.max(1, Math.round(estimatedRunOutDays))
                                    + " days. Consider restocking."
                    );
                }
            }

            if (medicine.expiryDate() != null) {

                long daysToExpiry = ChronoUnit.DAYS.between(
                        LocalDate.now(),
                        medicine.expiryDate()
                );

                if (daysToExpiry >= 0 && daysToExpiry <= 30) {

                    insights.add(
                            medicine.name()
                                    + " is nearing expiry in "
                                    + daysToExpiry
                                    + " days. Consider selling or reviewing this stock."
                    );
                }
            }
        }

        if (insights.isEmpty()) {
            insights.add(
                    "Current stock and recent sales do not indicate any immediate issue."
            );
        }

        return insights;
    }
}